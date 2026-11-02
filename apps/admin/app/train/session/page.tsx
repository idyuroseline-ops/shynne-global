'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    Camera,
    RefreshCw,
    Sparkles,
    Check,
    ArrowRight,
    ChevronLeft,
    Clock,
    Pill,
    Calendar,
    UploadCloud,
} from 'lucide-react';
import { TraineeSessionRecord, IngestedProductItem } from '@shynne/types';

type TraineeStep = 'concerns' | 'routine' | 'consent' | 'scan' | 'submitted';

function TraineeSessionContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [session, setSession] = useState<TraineeSessionRecord | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Current Step
    const [currentStep, setCurrentStep] = useState<TraineeStep>('concerns');

    // 1. Skin Concerns & Profile
    const [primaryConcern, setPrimaryConcern] = useState('Melasma & Sun Spots');
    const [skinType, setSkinType] = useState('Combination / Sensitive');

    // 2. Skincare Routine & Ingested Products
    const [availableProducts, setAvailableProducts] = useState<IngestedProductItem[]>([]);
    const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
    const [customProducts, setCustomProducts] = useState('');
    const [amRoutine, setAmRoutine] = useState('');
    const [pmRoutine, setPmRoutine] = useState('');

    // 3. Consent
    const [signerName, setSignerName] = useState('');
    const [hasAgreedTerms, setHasAgreedTerms] = useState(false);
    const [isSubmittingConsent, setIsSubmittingConsent] = useState(false);

    // 4. Camera & Scan
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isUploadingScan, setIsUploadingScan] = useState(false);
    const [scanDayNumber, setScanDayNumber] = useState(1);

    // Load Session
    useEffect(() => {
        if (!token) {
            setError('Missing invitation token. Please request a valid invite link.');
            setIsLoading(false);
            return;
        }

        fetch(`/api/trainees?token=${encodeURIComponent(token)}`)
            .then((r) => r.json())
            .then((json) => {
                if (json?.data) {
                    setSession(json.data);
                    setSignerName(json.data.traineeName);
                    // Determine initial step based on consent status
                    if (json.data.legalConsentAccepted) {
                        setCurrentStep('scan');
                    }
                } else {
                    setError('Invalid or expired invitation link.');
                }
            })
            .catch(() => setError('Failed to verify session.'))
            .finally(() => setIsLoading(false));

        // Load Products catalog for easy selection
        fetch('/api/products')
            .then((r) => r.json())
            .then((json) => {
                if (json?.data) setAvailableProducts(json.data);
            })
            .catch(() => {});
    }, [token]);

    // Cleanup camera stream on unmount
    useEffect(() => {
        return () => {
            if (cameraStream) {
                cameraStream.getTracks().forEach((track) => track.stop());
            }
        };
    }, [cameraStream]);

    // Camera Controls
    const startCamera = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
                audio: false,
            });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setCameraStream(stream);
            setIsCameraActive(true);
        } catch (err) {
            console.warn('Direct webcam access not allowed, falling back to photo upload picker.', err);
            // Fallback to native device camera input
            fileInputRef.current?.click();
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach((t) => t.stop());
            setCameraStream(null);
        }
        setIsCameraActive(false);
    };

    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current) return;
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
            setCapturedImage(dataUrl);
            stopCamera();
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    setCapturedImage(event.target.result as string);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Consent Submit
    const handleConsentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!hasAgreedTerms || !session) return;
        setIsSubmittingConsent(true);

        try {
            const res = await fetch(`/api/trainees/${session.sessionId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'accept_consent', token: session.token }),
            });
            if (res.ok) {
                const updated = await res.json();
                setSession(updated.data);
                setCurrentStep('scan');
            }
        } catch (err) {
            console.error('Failed to accept consent', err);
        } finally {
            setIsSubmittingConsent(false);
        }
    };

    // Submit Scan for Clinician Review
    const handleSubmitScan = async () => {
        if (!session) return;
        setIsUploadingScan(true);

        try {
            const attachedProducts = availableProducts.filter((p) => selectedProductIds.includes(p.id));
            const routineSummary = [
                primaryConcern ? `Concern: ${primaryConcern}` : null,
                skinType ? `Skin: ${skinType}` : null,
                amRoutine ? `AM: ${amRoutine}` : null,
                pmRoutine ? `PM: ${pmRoutine}` : null,
                customProducts ? `Other: ${customProducts}` : null,
            ].filter(Boolean).join(' | ');

            const res = await fetch('/api/scans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: session.traineeName,
                    cohortTag: session.cohortTag,
                    imageUrl: capturedImage || '/images/scan-before-wide.jpg',
                    concerns: [primaryConcern],
                    activeRegimen: attachedProducts,
                    routineSummary,
                    dayNumber: scanDayNumber,
                }),
            });

            if (res.ok) {
                // Increment trainee annotations count
                await fetch(`/api/trainees/${session.sessionId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'increment_count', token: session.token }),
                });

                setCurrentStep('submitted');
            }
        } catch (err) {
            console.error('Error submitting scan', err);
        } finally {
            setIsUploadingScan(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#181312] flex items-center justify-center p-6 text-white/60 font-mono text-xs">
                Verifying your private participant session...
            </div>
        );
    }

    if (error || !session) {
        return (
            <div className="min-h-screen bg-[#181312] flex items-center justify-center p-6">
                <div className="max-w-md w-full p-8 rounded-3xl bg-[#231a18] border border-red-500/30 text-center flex flex-col items-center gap-3">
                    <AlertCircle className="w-8 h-8 text-red-400" />
                    <h2 className="text-lg font-serif text-white m-0">Link Unavailable</h2>
                    <p className="text-xs font-mono text-white/60 m-0">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#181312] text-[#f8f1e8] flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 font-sans">
            {/* Top Minimalist Brand Header */}
            <div className="w-full max-w-2xl flex items-center justify-between pb-6 border-b border-white/10 mb-6">
                <div className="flex items-center gap-3">
                    <span className="font-serif text-xl tracking-wider font-semibold text-white">SHYNNE</span>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[var(--color-peach)]/15 text-[var(--color-peach)] border border-[var(--color-peach)]/30 font-bold uppercase">
                        Participant Portal
                    </span>
                </div>
                <div className="text-right">
                    <span className="text-xs font-mono text-white/90 block font-bold">{session.traineeName}</span>
                    <span className="text-[10px] font-mono text-white/40">{session.cohortTag}</span>
                </div>
            </div>

            <div className="w-full max-w-2xl">
                {/* STEP 1: SKIN CONCERNS & PROFILE */}
                {currentStep === 'concerns' && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-6 shadow-2xl">
                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-peach)] font-bold">
                                Step 1 of 4 · Skin Profile
                            </span>
                            <h1 className="text-2xl font-serif text-white mt-1 m-0">
                                Welcome, {session.traineeName}
                            </h1>
                            <p className="text-xs font-sans text-white/60 mt-1.5 m-0 leading-relaxed">
                                Tell us about your skin so your scans are calibrated against your actual concerns and goals.
                            </p>
                        </div>

                        {/* Primary Skin Concern Selection */}
                        <div className="flex flex-col gap-2.5">
                            <label className="text-xs font-mono uppercase text-white/70">
                                Primary Concern You Want to Track:
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {[
                                    { label: 'Melasma & Sun Spots', desc: 'Brown patches and UV discoloration' },
                                    { label: 'Post-Acne Blemishes', desc: 'Dark marks left after breakouts' },
                                    { label: 'Active Breakouts / Blemishes', desc: 'Surface bumps and inflammation' },
                                    { label: 'Barrier Redness & Stinging', desc: 'Compromised skin, flushed cheeks' },
                                    { label: 'Uneven Texture & Dullness', desc: 'Rough skin feeling and lack of radiance' },
                                ].map((item) => (
                                    <button
                                        key={item.label}
                                        type="button"
                                        onClick={() => setPrimaryConcern(item.label)}
                                        className={`p-3 rounded-2xl text-left border transition-all ${
                                            primaryConcern === item.label
                                                ? 'bg-[var(--color-peach)]/20 border-[var(--color-peach)] text-white shadow-sm'
                                                : 'bg-black/30 border-white/10 text-white/70 hover:bg-white/5'
                                        }`}
                                    >
                                        <div className="text-xs font-mono font-bold">{item.label}</div>
                                        <div className="text-[11px] font-sans text-white/50 mt-0.5">{item.desc}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Skin Type */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-mono uppercase text-white/70">Skin Type:</label>
                            <div className="flex flex-wrap gap-2">
                                {['Oily', 'Dry', 'Combination / Sensitive', 'Normal'].map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => setSkinType(type)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all ${
                                            skinType === type
                                                ? 'bg-white text-[#181312] font-bold'
                                                : 'bg-black/40 text-white/60 hover:text-white border border-white/10'
                                        }`}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setCurrentStep('routine')}
                            className="mt-2 py-3 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                        >
                            <span>Next: Enter Your Skincare Routine</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* STEP 2: PRODUCTS & ROUTINE */}
                {currentStep === 'routine' && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-peach)] font-bold">
                                    Step 2 of 4 · Skincare Products
                                </span>
                                <h2 className="text-2xl font-serif text-white mt-1 m-0">What Products Do You Use?</h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCurrentStep('concerns')}
                                className="text-xs font-mono text-white/50 hover:text-white flex items-center gap-1"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                                <span>Back</span>
                            </button>
                        </div>

                        {/* Catalog Product Checkboxes */}
                        {availableProducts.length > 0 && (
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-mono uppercase text-white/70">
                                    Select Products In Your Routine:
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                                    {availableProducts.map((p) => {
                                        const isSelected = selectedProductIds.includes(p.id);
                                        return (
                                            <button
                                                key={p.id}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedProductIds((prev) =>
                                                        prev.includes(p.id) ? prev.filter((id) => id !== p.id) : [...prev, p.id]
                                                    );
                                                }}
                                                className={`p-2.5 rounded-xl text-left border transition-all text-xs font-mono flex items-center justify-between ${
                                                    isSelected
                                                        ? 'bg-[var(--color-peach)]/20 border-[var(--color-peach)] text-white font-bold'
                                                        : 'bg-black/30 border-white/10 text-white/70 hover:bg-white/5'
                                                }`}
                                            >
                                                <div className="truncate pr-2">
                                                    <span className="block truncate">{p.productName}</span>
                                                    <span className="text-[10px] font-sans text-white/40">{p.bottleSize}</span>
                                                </div>
                                                <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${isSelected ? 'bg-[var(--color-peach)] text-black' : 'border border-white/20'}`}>
                                                    {isSelected && '✓'}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Custom Products Input */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-mono uppercase text-white/70">
                                Other Products / Serums You Use:
                            </label>
                            <input
                                type="text"
                                value={customProducts}
                                onChange={(e) => setCustomProducts(e.target.value)}
                                placeholder="e.g. Cerave Cleanser, The Ordinary Niacinamide, La Roche Posay SPF 50"
                                className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                            />
                        </div>

                        {/* AM / PM Cadence */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-mono uppercase text-white/70">Morning Routine:</label>
                                <input
                                    type="text"
                                    value={amRoutine}
                                    onChange={(e) => setAmRoutine(e.target.value)}
                                    placeholder="e.g. Rinse + Moisturizer + Sunscreen"
                                    className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-mono uppercase text-white/70">Evening Routine:</label>
                                <input
                                    type="text"
                                    value={pmRoutine}
                                    onChange={(e) => setPmRoutine(e.target.value)}
                                    placeholder="e.g. Cleanser + Active Serum + Cream"
                                    className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                                />
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setCurrentStep('consent')}
                            className="mt-2 py-3 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                        >
                            <span>Next: Review Training Consent</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* STEP 3: TRAINING & DATA CONSENT */}
                {currentStep === 'consent' && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-[var(--color-sage)]/20 border border-[var(--color-sage)]/30 flex items-center justify-center">
                                    <ShieldCheck className="w-5 h-5 text-[var(--color-sage)]" />
                                </div>
                                <div>
                                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-sage)] font-bold">
                                        Step 3 of 4 · Legal Consent
                                    </span>
                                    <h2 className="text-2xl font-serif text-white m-0">Participant Agreement</h2>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCurrentStep('routine')}
                                className="text-xs font-mono text-white/50 hover:text-white flex items-center gap-1"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                                <span>Back</span>
                            </button>
                        </div>

                        <div className="bg-black/50 border border-white/15 rounded-2xl p-4 text-[11px] font-mono text-white/80 max-h-48 overflow-y-auto space-y-3 leading-relaxed">
                            <p className="font-bold text-white m-0">1. USE OF SCANS FOR SKIN PROGRESS & AI CALIBRATION:</p>
                            <p className="m-0 text-white/70">
                                You agree that your facial scan images and routine details will be evaluated by clinicians and utilized to train SHYNNE&apos;s computer vision algorithms for non-medical skin tracking.
                            </p>
                            <p className="font-bold text-white m-0">2. PRIVACY & ANONYMIZATION:</p>
                            <p className="m-0 text-white/70">
                                All scans are encrypted. Your data is not sold or shared with advertisers. Clinical ground-truth models strip all personal identifiers.
                            </p>
                        </div>

                        <form onSubmit={handleConsentSubmit} className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs font-mono uppercase text-white/60">Digital Signature</label>
                                <input
                                    type="text"
                                    required
                                    value={signerName}
                                    onChange={(e) => setSignerName(e.target.value)}
                                    className="bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                                />
                            </div>

                            <label className="flex items-start gap-2.5 cursor-pointer text-xs font-mono text-white/80 select-none">
                                <input
                                    type="checkbox"
                                    required
                                    checked={hasAgreedTerms}
                                    onChange={(e) => setHasAgreedTerms(e.target.checked)}
                                    className="mt-0.5 accent-[var(--color-peach)] rounded"
                                />
                                <span>
                                    I confirm I am {session.traineeName} and consent to having my facial scans and skincare routine evaluated for clinical calibration and model training.
                                </span>
                            </label>

                            <button
                                type="submit"
                                disabled={!hasAgreedTerms || isSubmittingConsent}
                                className="mt-2 py-3 px-6 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                            >
                                <CheckCircle2 className="w-4 h-4 text-[var(--color-forest)]" />
                                <span>{isSubmittingConsent ? 'Recording Consent...' : 'Sign & Proceed to Camera Scan'}</span>
                            </button>
                        </form>
                    </div>
                )}

                {/* STEP 4: INTERACTIVE CAMERA SCAN */}
                {currentStep === 'scan' && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-6 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-peach)] font-bold">
                                    Step 4 of 4 · Face Scan
                                </span>
                                <h2 className="text-2xl font-serif text-white mt-1 m-0">Take Your Face Scan</h2>
                                <p className="text-xs font-sans text-white/60 mt-1 m-0">
                                    Keep your face centered in natural light. Remove makeup or glasses if possible.
                                </p>
                            </div>
                        </div>

                        {/* Camera Box */}
                        <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-black border border-white/20 flex flex-col items-center justify-center shadow-inner">
                            {capturedImage ? (
                                <img
                                    src={capturedImage}
                                    alt="Captured face scan"
                                    className="w-full h-full object-cover object-center"
                                />
                            ) : (
                                <>
                                    <video
                                        ref={videoRef}
                                        autoPlay
                                        playsInline
                                        muted
                                        className={`w-full h-full object-cover ${isCameraActive ? 'block' : 'hidden'}`}
                                    />
                                    {!isCameraActive && (
                                        <div className="flex flex-col items-center gap-3 p-6 text-center">
                                            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center border border-white/10">
                                                <Camera className="w-8 h-8 text-[var(--color-peach)]" />
                                            </div>
                                            <span className="text-xs font-mono text-white/80">Camera Ready</span>
                                            <p className="text-[11px] font-sans text-white/50 max-w-xs m-0">
                                                Tap the button below to turn on your live camera or snap a photo directly on your phone.
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                            <canvas ref={canvasRef} className="hidden" />
                        </div>

                        {/* Camera Actions */}
                        <div className="flex flex-col gap-3">
                            {capturedImage ? (
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCapturedImage(null);
                                            startCamera();
                                        }}
                                        className="w-1/2 py-3 rounded-2xl bg-white/10 text-white font-mono text-xs font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <RefreshCw className="w-3.5 h-3.5" />
                                        <span>Retake Photo</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSubmitScan}
                                        disabled={isUploadingScan}
                                        className="w-1/2 py-3 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        {isUploadingScan ? (
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Check className="w-4 h-4 text-[var(--color-forest)]" />
                                        )}
                                        <span>{isUploadingScan ? 'Submitting...' : 'Submit for Clinician Review'}</span>
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col sm:flex-row gap-3">
                                    {isCameraActive ? (
                                        <button
                                            type="button"
                                            onClick={capturePhoto}
                                            className="w-full py-3.5 rounded-2xl bg-[var(--color-peach)] text-[#181312] font-mono text-xs font-bold hover:bg-white transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <Camera className="w-4 h-4" />
                                            <span>Capture Photo</span>
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={startCamera}
                                                className="w-full sm:w-1/2 py-3.5 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                                            >
                                                <Camera className="w-4 h-4" />
                                                <span>Open Live Camera</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="w-full sm:w-1/2 py-3.5 rounded-2xl bg-white/10 text-white font-mono text-xs font-bold hover:bg-white/20 transition-all flex items-center justify-center gap-2 cursor-pointer border border-white/10"
                                            >
                                                <UploadCloud className="w-4 h-4" />
                                                <span>Take Selfie / Upload</span>
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}

                            {/* Hidden native device camera file picker */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                capture="user"
                                onChange={handleFileUpload}
                                className="hidden"
                            />
                        </div>
                    </div>
                )}

                {/* STEP 5: SUBMITTED CONFIRMATION & PERSONAL HISTORY */}
                {currentStep === 'submitted' && (
                    <div className="p-8 sm:p-10 rounded-3xl bg-[#231a18] border border-[var(--color-sage)]/30 flex flex-col items-center text-center gap-6 shadow-2xl">
                        <div className="w-16 h-16 rounded-3xl bg-[var(--color-sage)]/20 border border-[var(--color-sage)]/40 flex items-center justify-center text-[var(--color-sage)]">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>

                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-sage)] font-bold">
                                Scan Successfully Submitted
                            </span>
                            <h2 className="text-2xl sm:text-3xl font-serif text-white mt-1 m-0">
                                Thank You, {session.traineeName}!
                            </h2>
                            <p className="text-xs font-sans text-white/70 mt-2 max-w-md m-0 leading-relaxed">
                                Your scan and routine details have been recorded and queued for your lead clinician. They will review your skin calibration and log your progress.
                            </p>
                        </div>

                        {/* Summary Card */}
                        <div className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-left flex flex-col gap-2.5 text-xs font-mono">
                            <div className="flex items-center justify-between text-white/60 text-[11px]">
                                <span>Tracked Concern</span>
                                <span className="text-white font-bold">{primaryConcern}</span>
                            </div>
                            <div className="flex items-center justify-between text-white/60 text-[11px]">
                                <span>Skin Classification</span>
                                <span className="text-white">{skinType}</span>
                            </div>
                            <div className="flex items-center justify-between text-white/60 text-[11px]">
                                <span>Evaluation Status</span>
                                <span className="text-[var(--color-peach)] font-bold">⏳ Awaiting Clinician Review</span>
                            </div>
                            <div className="flex items-center justify-between text-white/60 text-[11px]">
                                <span>Cohort Calibration</span>
                                <span className="text-white/80">{session.cohortTag}</span>
                            </div>
                        </div>

                        <div className="pt-2 flex flex-col sm:flex-row gap-3 w-full">
                            <button
                                type="button"
                                onClick={() => {
                                    setCapturedImage(null);
                                    setScanDayNumber((d) => d + 7);
                                    setCurrentStep('scan');
                                }}
                                className="w-full py-3 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Camera className="w-4 h-4" />
                                <span>Take Another Check-In Scan</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function TraineeSessionPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#181312] flex items-center justify-center text-white font-mono text-xs">Loading Participant Portal...</div>}>
            <TraineeSessionContent />
        </Suspense>
    );
}
