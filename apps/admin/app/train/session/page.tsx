'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    Camera,
    RefreshCw,
    Check,
    ArrowRight,
    ChevronLeft,
    Clock,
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
            <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 text-[#7A6F68] font-mono text-xs">
                Verifying your private participant session...
            </div>
        );
    }

    if (error || !session) {
        return (
            <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6">
                <div className="max-w-md w-full p-8 rounded-3xl bg-white border border-[#F2D5CA] text-center flex flex-col items-center gap-3 shadow-xs">
                    <AlertCircle className="w-8 h-8 text-[#A6533D]" />
                    <h2 className="font-serif text-xl font-normal text-[#1C1614] m-0">Link Unavailable</h2>
                    <p className="text-xs text-[#7A6F68] m-0">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1614] flex flex-col items-center justify-center p-4 sm:p-6 md:p-10 font-sans antialiased">
            {/* Top Brand Header */}
            <div className="w-full max-w-2xl flex items-center justify-between pb-6 border-b border-[#EBE3D8] mb-6">
                <div className="flex items-center gap-3">
                    <span className="font-serif text-xl tracking-wider font-semibold text-[#1C1614]">SHYNNE</span>
                    <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-bold uppercase">
                        Participant Portal
                    </span>
                </div>
                <div className="text-right">
                    <span className="text-xs font-mono text-[#1C1614] block font-bold">{session.traineeName}</span>
                    <span className="text-[10px] font-mono text-[#8A7F77]">{session.cohortTag}</span>
                </div>
            </div>

            <div className="w-full max-w-2xl">
                {/* STEP 1: SKIN CONCERNS & PROFILE */}
                {currentStep === 'concerns' && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E5DDD2] flex flex-col gap-6 shadow-xs">
                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[#A6533D] font-bold">
                                Step 1 of 4 · Skin Profile
                            </span>
                            <h1 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1614] mt-1 m-0">
                                Welcome, {session.traineeName}
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1.5 m-0 leading-relaxed">
                                Tell us about your skin so your scans are calibrated against your actual concerns and goals.
                            </p>
                        </div>

                        {/* Primary Skin Concern Selection */}
                        <div className="flex flex-col gap-2.5">
                            <label className="text-xs text-[#7A6F68] font-medium">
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
                                        className={`p-3.5 rounded-2xl text-left border transition-all cursor-pointer ${
                                            primaryConcern === item.label
                                                ? 'bg-[#FCECE7] border-[#F2D5CA] text-[#1C1614] shadow-xs'
                                                : 'bg-[#FAF8F5] border-[#E8E2D9] text-[#6A5F57] hover:bg-[#F2ECE4]'
                                        }`}
                                    >
                                        <div className="text-xs font-mono font-bold text-[#1C1614]">{item.label}</div>
                                        <div className="text-[11px] text-[#7A6F68] mt-0.5">{item.desc}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Skin Type */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs text-[#7A6F68] font-medium">Skin Type:</label>
                            <div className="flex flex-wrap gap-2">
                                {['Oily', 'Dry', 'Combination / Sensitive', 'Normal'].map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => setSkinType(type)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                                            skinType === type
                                                ? 'bg-[#1C1614] text-white font-bold'
                                                : 'bg-[#FAF8F5] text-[#6A5F57] hover:text-[#1C1614] border border-[#E2D9CE]'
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
                            className="mt-2 py-3 rounded-2xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                        >
                            <span>Next: Enter Your Skincare Routine</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* STEP 2: PRODUCTS & ROUTINE */}
                {currentStep === 'routine' && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E5DDD2] flex flex-col gap-6 shadow-xs">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-mono uppercase tracking-wider text-[#A6533D] font-bold">
                                    Step 2 of 4 · Skincare Products
                                </span>
                                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1614] mt-1 m-0">What Products Do You Use?</h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCurrentStep('concerns')}
                                className="text-xs font-mono text-[#7A6F68] hover:text-[#1C1614] flex items-center gap-1"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                                <span>Back</span>
                            </button>
                        </div>

                        {/* Catalog Product Checkboxes */}
                        {availableProducts.length > 0 && (
                            <div className="flex flex-col gap-2">
                                <label className="text-xs text-[#7A6F68] font-medium">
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
                                                className={`p-2.5 rounded-xl text-left border transition-all text-xs font-mono flex items-center justify-between cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-[#FCECE7] border-[#F2D5CA] text-[#1C1614] font-bold'
                                                        : 'bg-[#FAF8F5] border-[#E8E2D9] text-[#6A5F57] hover:bg-[#F2ECE4]'
                                                }`}
                                            >
                                                <div className="truncate pr-2">
                                                    <span className="block truncate font-bold">{p.productName}</span>
                                                    <span className="text-[10px] text-[#7A6F68]">{p.bottleSize}</span>
                                                </div>
                                                <span className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${isSelected ? 'bg-[#1C1614] text-white font-bold' : 'border border-[#CFC3B6]'}`}>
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
                            <label className="text-xs text-[#7A6F68] font-medium">
                                Other Serums or Creams You Use:
                            </label>
                            <input
                                type="text"
                                value={customProducts}
                                onChange={(e) => setCustomProducts(e.target.value)}
                                placeholder="e.g. Cerave Cleanser, The Ordinary Niacinamide, La Roche Posay SPF 50"
                                className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                            />
                        </div>

                        {/* AM / PM Cadence */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs text-[#7A6F68] font-medium">Morning Routine:</label>
                                <input
                                    type="text"
                                    value={amRoutine}
                                    onChange={(e) => setAmRoutine(e.target.value)}
                                    placeholder="e.g. Rinse + Moisturizer + Sunscreen"
                                    className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs text-[#7A6F68] font-medium">Evening Routine:</label>
                                <input
                                    type="text"
                                    value={pmRoutine}
                                    onChange={(e) => setPmRoutine(e.target.value)}
                                    placeholder="e.g. Cleanser + Active Serum + Cream"
                                    className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                                />
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setCurrentStep('consent')}
                            className="mt-2 py-3 rounded-2xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                        >
                            <span>Next: Review Training Consent</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* STEP 3: TRAINING & DATA CONSENT */}
                {currentStep === 'consent' && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E5DDD2] flex flex-col gap-6 shadow-xs">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-[#EBF4E8] border border-[#CFE5CA] flex items-center justify-center">
                                    <ShieldCheck className="w-5 h-5 text-[#2F6B38]" />
                                </div>
                                <div>
                                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#2F6B38] font-bold">
                                        Step 3 of 4 · Legal Consent
                                    </span>
                                    <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1614] m-0">Participant Agreement</h2>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setCurrentStep('routine')}
                                className="text-xs font-mono text-[#7A6F68] hover:text-[#1C1614] flex items-center gap-1"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                                <span>Back</span>
                            </button>
                        </div>

                        <div className="bg-[#FAF8F5] border border-[#E5DDD2] rounded-2xl p-4 text-[11px] font-mono text-[#4A403A] max-h-48 overflow-y-auto space-y-3 leading-relaxed">
                            <p className="font-bold text-[#1C1614] m-0">1. USE OF SCANS FOR SKIN PROGRESS &amp; AI CALIBRATION:</p>
                            <p className="m-0 text-[#6A5F57]">
                                You agree that your facial scan images and routine details will be evaluated by clinicians and utilized to train SHYNNE&apos;s computer vision algorithms for non-medical skin tracking.
                            </p>
                            <p className="font-bold text-[#1C1614] m-0">2. PRIVACY &amp; ANONYMIZATION:</p>
                            <p className="m-0 text-[#6A5F57]">
                                All scans are encrypted. Your data is not sold or shared with advertisers. Clinical ground-truth models strip all personal identifiers.
                            </p>
                        </div>

                        <form onSubmit={handleConsentSubmit} className="flex flex-col gap-4">
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs text-[#7A6F68] font-medium">Digital Signature (Legal Name)</label>
                                <input
                                    type="text"
                                    required
                                    value={signerName}
                                    onChange={(e) => setSignerName(e.target.value)}
                                    className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                                />
                            </div>

                            <label className="flex items-start gap-2.5 cursor-pointer text-xs font-mono text-[#4A403A] select-none">
                                <input
                                    type="checkbox"
                                    required
                                    checked={hasAgreedTerms}
                                    onChange={(e) => setHasAgreedTerms(e.target.checked)}
                                    className="mt-0.5 accent-[#1C1614] rounded"
                                />
                                <span>
                                    I confirm I am {session.traineeName} and consent to having my facial scans and skincare routine evaluated for clinical calibration and model training.
                                </span>
                            </label>

                            <button
                                type="submit"
                                disabled={!hasAgreedTerms || isSubmittingConsent}
                                className="mt-2 py-3 px-6 rounded-2xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                            >
                                <CheckCircle2 className="w-4 h-4 text-[#7D9B76]" />
                                <span>{isSubmittingConsent ? 'Recording Consent...' : 'Sign & Proceed to Camera Scan'}</span>
                            </button>
                        </form>
                    </div>
                )}

                {/* STEP 4: INTERACTIVE CAMERA SCAN (Guided Face Alignment) */}
                {currentStep === 'scan' && (
                    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E5DDD2] flex flex-col gap-6 shadow-xs">
                        <div className="flex items-center justify-between">
                            <div>
                                <span className="text-[10px] font-mono uppercase tracking-wider text-[#A6533D] font-bold">
                                    Step 4 of 4 · Face Scan
                                </span>
                                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1614] mt-1 m-0">Take Your Face Scan</h2>
                                <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                    Keep your face centered inside the frame in natural lighting.
                                </p>
                            </div>
                        </div>

                        {/* Camera Box with Guided Oval Overlay */}
                        <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-[#EAE2D8] border border-[#E5DDD2] flex flex-col items-center justify-center shadow-inner">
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
                                    {isCameraActive && (
                                        /* Guided Oval Alignment Frame */
                                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                            <div className="w-48 h-64 sm:w-56 sm:h-72 border-2 border-dashed border-white/80 rounded-full shadow-lg" />
                                            <span className="absolute bottom-4 px-3 py-1 rounded-full bg-black/60 text-white text-[11px] font-mono backdrop-blur-md">
                                                Center your face in natural light
                                            </span>
                                        </div>
                                    )}
                                    {!isCameraActive && (
                                        <div className="flex flex-col items-center gap-3 p-6 text-center">
                                            <div className="w-16 h-16 rounded-full bg-[#F5E8E2] border border-[#EADFD7] flex items-center justify-center text-[#C96B4E]">
                                                <Camera className="w-8 h-8" />
                                            </div>
                                            <span className="text-xs font-mono font-bold text-[#1C1614]">Camera Viewfinder</span>
                                            <p className="text-[11px] text-[#7A6F68] max-w-xs m-0">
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
                                        className="w-1/2 py-3 rounded-2xl bg-[#FAF8F5] border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <RefreshCw className="w-3.5 h-3.5" />
                                        <span>Retake Photo</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleSubmitScan}
                                        disabled={isUploadingScan}
                                        className="w-1/2 py-3 rounded-2xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        {isUploadingScan ? (
                                            <RefreshCw className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Check className="w-4 h-4 text-[#7D9B76]" />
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
                                            className="w-full py-3.5 rounded-2xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                                        >
                                            <Camera className="w-4 h-4 text-[#E89A7F]" />
                                            <span>Capture Photo</span>
                                        </button>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                onClick={startCamera}
                                                className="w-full sm:w-1/2 py-3.5 rounded-2xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                                            >
                                                <Camera className="w-4 h-4 text-[#E89A7F]" />
                                                <span>Open Live Camera</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="w-full sm:w-1/2 py-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all flex items-center justify-center gap-2 cursor-pointer"
                                            >
                                                <UploadCloud className="w-4 h-4" />
                                                <span>Take Selfie / Upload</span>
                                            </button>
                                        </>
                                    )}
                                </div>
                            )}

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
                    <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#CFE5CA] flex flex-col items-center text-center gap-6 shadow-xs">
                        <div className="w-16 h-16 rounded-3xl bg-[#EBF4E8] border border-[#CFE5CA] flex items-center justify-center text-[#2F6B38]">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>

                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[#2F6B38] font-bold">
                                Scan Successfully Submitted
                            </span>
                            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#1C1614] mt-1 m-0">
                                Thank You, {session.traineeName}!
                            </h2>
                            <p className="text-xs text-[#7A6F68] mt-2 max-w-md m-0 leading-relaxed">
                                Your scan and routine details have been recorded and queued for Dr. Rose. They will review your skin calibration and log your progress.
                            </p>
                        </div>

                        {/* Summary Card */}
                        <div className="w-full bg-[#FAF8F5] border border-[#E5DDD2] rounded-2xl p-4 text-left flex flex-col gap-2 text-xs font-mono">
                            <div className="flex items-center justify-between text-[#7A6F68] text-[11px]">
                                <span>Tracked Concern</span>
                                <span className="text-[#1C1614] font-bold">{primaryConcern}</span>
                            </div>
                            <div className="flex items-center justify-between text-[#7A6F68] text-[11px]">
                                <span>Skin Classification</span>
                                <span className="text-[#1C1614]">{skinType}</span>
                            </div>
                            <div className="flex items-center justify-between text-[#7A6F68] text-[11px]">
                                <span>Evaluation Status</span>
                                <span className="text-[#A6533D] font-bold">⏳ Awaiting Clinician Review</span>
                            </div>
                            <div className="flex items-center justify-between text-[#7A6F68] text-[11px]">
                                <span>Cohort Calibration</span>
                                <span className="text-[#1C1614]">{session.cohortTag}</span>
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
                                className="w-full py-3 rounded-2xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Camera className="w-4 h-4 text-[#E89A7F]" />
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
        <Suspense fallback={<div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-[#7A6F68] font-mono text-xs">Loading Participant Portal...</div>}>
            <TraineeSessionContent />
        </Suspense>
    );
}
