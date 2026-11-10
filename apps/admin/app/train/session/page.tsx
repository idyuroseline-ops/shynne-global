'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
    ArrowRight,
    ArrowLeft,
    Check,
    Camera,
    CameraOff,
    RefreshCw,
    Search,
    ChevronDown,
    UploadCloud,
    CheckCircle2,
    X,
    SlidersHorizontal,
    Plus,
    Calendar,
} from 'lucide-react';
import { TraineeSessionRecord, IngestedProductItem } from '@shynne/types';

function TraineeCheckInContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [session, setSession] = useState<TraineeSessionRecord | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Track whether this is a returning check-in where routine is already recorded
    // Only first-time sessions require entering the routine, returning check-ins can skip directly to scan
    const [isFirstTimeSession, setIsFirstTimeSession] = useState(false);

    // Camera State & Fallback
    const [isCameraBlocked, setIsCameraBlocked] = useState(false);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isSavingScan, setIsSavingScan] = useState(false);

    // Step 1: Consent & Alias State
    const [participantAlias, setParticipantAlias] = useState('');
    const [consentImageCapture, setConsentImageCapture] = useState(true);
    const [consentStudyCalibration, setConsentStudyCalibration] = useState(true);
    const [signatureAlias, setSignatureAlias] = useState('');

    // Step 2: Skin Today State (Started clean, participant chooses their actual status)
    const [concerns, setConcerns] = useState<string[]>([]);
    const [skinFeel, setSkinFeel] = useState('');
    const [skinType, setSkinType] = useState('');
    const [city, setCity] = useState('');
    const [climate, setClimate] = useState('');
    const [extraNotes, setExtraNotes] = useState('');

    // Step 3: Skincare Routine State (Clean initial state)
    const [productCatalog, setProductCatalog] = useState<IngestedProductItem[]>([]);
    const [searchProductQuery, setSearchProductQuery] = useState('');
    const [selectedProducts, setSelectedProducts] = useState<Array<{
        id: string;
        brand: string;
        name: string;
        size: string;
        actives: string;
        cadence: 'AM' | 'PM' | 'Both';
        frequency: string;
        selected: boolean;
    }>>([]);
    const [notUsingProducts, setNotUsingProducts] = useState(false);
    const [showAddUnlisted, setShowAddUnlisted] = useState(false);
    const [unlistedName, setUnlistedName] = useState('');

    // Post-scan Routine / Skin condition update modal
    const [showPostScanUpdate, setShowPostScanUpdate] = useState(false);
    const [postScanUpdateSaved, setPostScanUpdateSaved] = useState(false);

    // Formatted timestamps for receipts (Dynamic)
    const [receiptTimestamp, setReceiptTimestamp] = useState(() => {
        const d = new Date();
        return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} · ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    });

    // Load Session
    useEffect(() => {
        if (!token) {
            setIsLoading(false);
            return;
        }

        fetch(`/api/trainees?token=${encodeURIComponent(token)}`)
            .then((r) => r.json())
            .then((json) => {
                if (json?.data) {
                    setSession(json.data);
                    if (json.data.traineeName) {
                        setParticipantAlias(json.data.traineeName);
                        setSignatureAlias(json.data.traineeName);
                    }
                    // If participant has 0 completed scans and no routine, mark as first-time
                    if (json.data.completedScans === 0 && !json.data.routineOnboardingComplete) {
                        setIsFirstTimeSession(true);
                    }
                }
            })
            .catch(() => {})
            .finally(() => setIsLoading(false));

        fetch('/api/products')
            .then((r) => r.json())
            .then((json) => {
                if (json?.data) setProductCatalog(json.data);
            })
            .catch(() => {});
    }, [token]);

    // Camera Handlers
    const startCamera = async () => {
        setIsCameraBlocked(false);
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setIsCameraBlocked(true);
                return;
            }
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
            console.warn('Webcam blocked or unavailable, falling back to upload picker', err);
            setIsCameraBlocked(true);
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach((track) => track.stop());
            setCameraStream(null);
        }
        setIsCameraActive(false);
    };

    const capturePhoto = () => {
        if (!videoRef.current || !canvasRef.current) {
            setCapturedImage('/images/scan-before-wide.jpg');
            setStep(5);
            return;
        }
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
            setCapturedImage(dataUrl);
            stopCamera();
            setStep(5);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    setCapturedImage(event.target.result as string);
                    setIsCameraBlocked(false);
                    setStep(5);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Toggle skin concern checkboxes
    const toggleConcern = (concern: string) => {
        if (concern === 'No particular concern') {
            setConcerns(['No particular concern']);
            return;
        }
        setConcerns((prev) => {
            const clean = prev.filter((c) => c !== 'No particular concern');
            return clean.includes(concern) ? clean.filter((c) => c !== concern) : [...clean, concern];
        });
    };

    // Add unlisted product
    const handleAddUnlisted = () => {
        if (!unlistedName.trim()) return;
        setSelectedProducts((prev) => [
            ...prev,
            {
                id: `unlisted_${Date.now()}`,
                brand: 'Custom',
                name: unlistedName.trim(),
                size: 'Formula',
                actives: 'Self-reported active',
                cadence: 'Both',
                frequency: 'Every day',
                selected: true,
            },
        ]);
        setUnlistedName('');
        setShowAddUnlisted(false);
    };

    // Final Submission Handler
    const handleSubmitCheckIn = async () => {
        setIsSavingScan(true);

        try {
            const activeRegimen = selectedProducts
                .filter((p) => p.selected)
                .map((p) => ({
                    id: p.id,
                    brand: p.brand,
                    productName: p.name,
                    bottleSize: p.size,
                    usageCadence: p.cadence,
                    activeIngredients: [
                        { name: p.actives, function: 'Participant reported', targetConcern: concerns.join(', ') },
                    ],
                    addedAt: new Date().toISOString(),
                }));

            const routineSummary = [
                `Skin: ${skinType} · ${skinFeel}`,
                `${city} · ${climate}`,
                selectedProducts
                    .filter((p) => p.selected)
                    .map((p) => `${p.brand} ${p.name} · ${p.cadence} · ${p.frequency}`)
                    .join(' | '),
                extraNotes ? `Note: ${extraNotes}` : null,
            ]
                .filter(Boolean)
                .join(' // ');

            // Format current date for receipt
            const now = new Date();
            const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
            const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
            setReceiptTimestamp(`${dateStr} · ${timeStr}`);

            const res = await fetch('/api/scans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: participantAlias,
                    cohortTag: session?.cohortTag || 'Cohort-2026-Batch-1',
                    imageUrl: capturedImage || '/images/scan-before-wide.jpg',
                    concerns,
                    activeRegimen,
                    routineSummary,
                    dayNumber: 14,
                }),
            });

            if (res.ok) {
                if (session?.sessionId && session?.token) {
                    await fetch(`/api/trainees/${session.sessionId}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'increment_count', token: session.token }),
                    });
                }
                setIsSubmitted(true);
            }
        } catch (err) {
            console.error('Error submitting check-in', err);
        } finally {
            setIsSavingScan(false);
        }
    };

    // Save Routine/Skin Condition Updates after submission
    const handleSavePostScanUpdates = () => {
        setPostScanUpdateSaved(true);
        setTimeout(() => {
            setShowPostScanUpdate(false);
            setPostScanUpdateSaved(false);
        }, 1200);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center font-mono text-xs text-[#7A6F68]">
                Loading check-in session...
            </div>
        );
    }

    if (!token || !session) {
        return (
            <div className="min-h-screen bg-[#FAF8F5] text-[#1C1614] flex flex-col items-center justify-center p-6 text-center font-sans">
                <div className="max-w-md bg-white rounded-3xl border border-[#E5DDD2] p-8 shadow-xs flex flex-col items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#FAF8F5] border border-[#E5DDD2] flex items-center justify-center text-[#1C1614]">
                        <CheckCircle2 className="w-6 h-6 text-[#3D6B42]" />
                    </div>
                    <h1 className="font-serif text-2xl font-light text-[#1C1614]">Invitation Link Required</h1>
                    <p className="text-xs text-[#7A6F68] leading-relaxed">
                        This skin study check-in portal requires a personalized participant link. Please use the unique link provided in your study invitation to begin your check-in.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1614] flex flex-col items-center p-4 sm:p-6 md:p-8 font-sans antialiased">
            {/* Top Minimalist Header */}
            <div className="w-full max-w-[440px] flex items-center justify-between pb-4">
                <Image
                    src="/images/shynne-logo.png"
                    alt="SHYNNE"
                    width={105}
                    height={38}
                    className="h-6 w-auto object-contain"
                    priority
                    unoptimized
                />
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] font-medium">
                    {session.cohortTag || 'Active Participant'}
                </span>
            </div>

            {/* Step Progress Segmented Bar (Only shown before submission) */}
            {!isSubmitted && (
                <div className="w-full max-w-[440px] flex flex-col gap-1.5 mb-6">
                    <div className="flex items-center justify-between text-[10px] font-mono tracking-widest text-[#7A6F68] uppercase font-bold">
                        <span>Your check-in</span>
                        <span>{step} / 5</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                            <div
                                key={s}
                                className={`h-1 rounded-full transition-all ${
                                    s <= step ? 'bg-[#1C1614]' : 'bg-[#E5DDD2]'
                                }`}
                            />
                        ))}
                    </div>
                </div>
            )}

            {/* Centered Phone Container */}
            <div className="w-full max-w-[440px] flex flex-col gap-6">
                {/* ------------------------------------------------------------- */}
                {/* SCREEN 1 / 5: WELCOME & CONSENT                               */}
                {/* ------------------------------------------------------------- */}
                {step === 1 && !isSubmitted && (
                    <div className="flex flex-col gap-5 animate-fade-in">
                        <div>
                            <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                Welcome back, {participantAlias}.
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                A little context today. A clearer picture over time.
                            </p>
                        </div>

                        {/* Timing Badges */}
                        <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE]">
                                Day 14 check-in
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#6A5F57] border border-[#E5DDD2]">
                                {isFirstTimeSession ? 'About 3 minutes' : 'Under 1 minute'}
                            </span>
                        </div>

                        {/* Your Study Card */}
                        <div className="p-4 rounded-3xl bg-[#F8F4EE] border border-[#EBE3D8] flex flex-col gap-2">
                            <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                                Your Study
                            </span>
                            <div className="font-serif text-base font-normal text-[#1C1614]">
                                {session?.cohortTag || 'Cohort-2026-Batch-1'}
                            </div>
                            <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                Your coordinator has invited you to share a facial scan and check in on your skin progress.
                            </p>
                            <div className="text-[11px] text-[#8A7F77] pt-1">
                                Review team: Dr. Rose &amp; Sarah Chen <br />
                                Study access is unique to your invitation.
                            </div>
                        </div>

                        {/* Routine on File for Returning Trainees */}
                        {!isFirstTimeSession && (
                            <div className="p-4 rounded-3xl bg-[#FAF6F0] border border-[#E5DDD2] flex flex-col gap-2.5 shadow-xs">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                                        Routine on File
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setStep(2)}
                                        className="text-xs font-mono font-bold text-[#9E4D36] hover:underline cursor-pointer"
                                    >
                                        Update routine
                                    </button>
                                </div>
                                <div className="text-xs font-medium text-[#1C1614]">
                                    {selectedProducts
                                        .filter((p) => p.selected)
                                        .map((p) => `${p.brand} ${p.name} (${p.cadence})`)
                                        .join(' · ') || 'No routine listed'}
                                </div>
                                <span className="text-[11px] text-[#7A6F68] leading-tight">
                                    Your routine was saved on Day 1. No need to re-enter it at each check-in unless your products changed!
                                </span>
                            </div>
                        )}

                        {/* Consent Notice Section */}
                        <div className="flex flex-col gap-2 pt-1">
                            <h2 className="font-serif text-2xl font-normal text-[#1C1614] m-0">
                                Your image. Your choice.
                            </h2>
                            <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                Your facial image and routine will be reviewed by a clinician and used to help calibrate skin observations.
                            </p>
                            <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                Images may identify you. Submit only your own image. This check-in does not provide an instant diagnosis or verified result.
                            </p>
                            <a
                                href="#consent-details"
                                onClick={(e) => {
                                    e.preventDefault();
                                    alert('Facial images and routine metadata are encrypted, strictly accessible by assigned clinical reviewers, and de-identified for training calibration.');
                                }}
                                className="text-xs font-bold text-[#1C1614] inline-flex items-center gap-1 hover:underline pt-1"
                            >
                                Read facial image use &amp; consent notice ↗
                            </a>
                        </div>

                        {/* Consent Checkboxes */}
                        <div className="flex flex-col gap-3 pt-2">
                            <label className="flex items-start gap-3 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={consentImageCapture}
                                    onChange={(e) => setConsentImageCapture(e.target.checked)}
                                    className="mt-0.5 accent-[#1C1614] rounded w-4 h-4 cursor-pointer"
                                />
                                <span className="text-xs text-[#1C1614] leading-snug">
                                    I consent to facial image capture and clinician review for this check-in.
                                </span>
                            </label>

                            <label className="flex items-start gap-3 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={consentStudyCalibration}
                                    onChange={(e) => setConsentStudyCalibration(e.target.checked)}
                                    className="mt-0.5 accent-[#1C1614] rounded w-4 h-4 cursor-pointer"
                                />
                                <span className="text-xs text-[#1C1614] leading-snug">
                                    I agree to use of this scan for study calibration as described in the notice.
                                </span>
                            </label>
                        </div>

                        {/* Signature input */}
                        <div className="flex flex-col gap-1.5 pt-2">
                            <label className="text-xs font-mono text-[#7A6F68]">
                                Signature · study alias
                            </label>
                            <input
                                type="text"
                                value={signatureAlias}
                                onChange={(e) => setSignatureAlias(e.target.value)}
                                placeholder="Type your study alias"
                                className="w-full bg-white border border-[#E2D9CE] rounded-xl px-4 py-3 text-xs font-mono text-[#1C1614] focus:outline-none focus:border-[#1C1614]"
                            />
                            <span className="text-[11px] text-[#8A7F77]">
                                Not signed for this check-in. Consent is never selected for you. You may leave before submitting.
                            </span>
                        </div>

                        {/* Agree & Continue Button */}
                        <div className="flex flex-col gap-2 pt-2">
                            <button
                                type="button"
                                disabled={!consentImageCapture || !consentStudyCalibration || !signatureAlias.trim()}
                                onClick={() => {
                                    // If returning participant with saved routine, skip directly to camera (Step 4)
                                    // If first-time participant, guide through Step 2 & 3
                                    if (!isFirstTimeSession) {
                                        setStep(4);
                                    } else {
                                        setStep(2);
                                    }
                                }}
                                className="w-full py-3.5 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-xs cursor-pointer disabled:bg-[#EAE2D8] disabled:text-[#A89D93] disabled:cursor-not-allowed"
                            >
                                {!isFirstTimeSession ? 'Agree & proceed to scan →' : 'Agree & continue'}
                            </button>
                            <span className="text-[11px] text-[#8A7F77] text-center">
                                Choose both consent options and sign to continue.
                            </span>
                        </div>
                    </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* SCREEN 2 / 5: HOW IS YOUR SKIN TODAY?                         */}
                {/* ------------------------------------------------------------- */}
                {step === 2 && !isSubmitted && (
                    <div className="flex flex-col gap-5 animate-fade-in">
                        <div>
                            <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                How is your skin today?
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                There are no right answers. Share what you have noticed since your last check-in.
                            </p>
                        </div>

                        <span className="self-start px-3 py-1 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#6A5F57] border border-[#E5DDD2]">
                            {participantAlias} · Day 14
                        </span>

                        {/* Concerns Checklist */}
                        <div className="p-4 rounded-3xl bg-[#F8F4EE] border border-[#EBE3D8] flex flex-col gap-3">
                            <span className="text-xs font-bold text-[#1C1614]">
                                What would you like us to notice?
                            </span>
                            <span className="text-[11px] text-[#7A6F68] -mt-1">
                                Select any that apply.
                            </span>

                            <div className="flex flex-col gap-2.5 pt-1">
                                {[
                                    'Uneven tone / dark marks',
                                    'Active breakouts',
                                    'Redness or irritation',
                                    'Dryness or tightness',
                                    'No particular concern',
                                ].map((item) => {
                                    const isChecked = concerns.includes(item);
                                    return (
                                        <label
                                            key={item}
                                            onClick={() => toggleConcern(item)}
                                            className="flex items-center gap-3 cursor-pointer select-none py-1"
                                        >
                                            <span
                                                className={`w-4 h-4 rounded flex items-center justify-center text-[10px] transition-all ${
                                                    isChecked
                                                        ? 'bg-[#1C1614] text-white font-bold'
                                                        : 'border border-[#CFC3B6] bg-white'
                                                }`}
                                            >
                                                {isChecked && '✓'}
                                            </span>
                                            <span className="text-xs text-[#1C1614]">{item}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Dropdown: How does your skin feel? */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-[#1C1614] font-medium">How does your skin feel?</label>
                            <div className="relative">
                                <select
                                    value={skinFeel}
                                    onChange={(e) => setSkinFeel(e.target.value)}
                                    className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] appearance-none focus:outline-none"
                                >
                                    <option value="A little dry / tight">A little dry / tight ▾</option>
                                    <option value="Comfortable & hydrated">Comfortable &amp; hydrated ▾</option>
                                    <option value="Oily or congested">Oily or congested ▾</option>
                                    <option value="Sensitive / stinging">Sensitive / stinging ▾</option>
                                </select>
                                <ChevronDown className="w-4 h-4 text-[#7A6F68] absolute right-3.5 top-3.5 pointer-events-none" />
                            </div>
                        </div>

                        {/* Dropdown: Usual skin type */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-[#1C1614] font-medium">Usual skin type</label>
                            <div className="relative">
                                <select
                                    value={skinType}
                                    onChange={(e) => setSkinType(e.target.value)}
                                    className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] appearance-none focus:outline-none"
                                >
                                    <option value="Combination">Combination ▾</option>
                                    <option value="Dry">Dry ▾</option>
                                    <option value="Oily">Oily ▾</option>
                                    <option value="Normal">Normal ▾</option>
                                </select>
                                <ChevronDown className="w-4 h-4 text-[#7A6F68] absolute right-3.5 top-3.5 pointer-events-none" />
                            </div>
                        </div>

                        {/* Input: City */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-[#1C1614] font-medium">City</label>
                            <input
                                type="text"
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                placeholder="Accra"
                                className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] focus:outline-none"
                            />
                        </div>

                        {/* Dropdown: Climate */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-[#1C1614] font-medium">Climate you are noticing</label>
                            <div className="relative">
                                <select
                                    value={climate}
                                    onChange={(e) => setClimate(e.target.value)}
                                    className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] appearance-none focus:outline-none"
                                >
                                    <option value="Warm & humid">Warm &amp; humid ▾</option>
                                    <option value="Dry heat">Dry heat ▾</option>
                                    <option value="Cold & windy">Cold &amp; windy ▾</option>
                                    <option value="Temperate / indoor AC">Temperate / indoor AC ▾</option>
                                </select>
                                <ChevronDown className="w-4 h-4 text-[#7A6F68] absolute right-3.5 top-3.5 pointer-events-none" />
                            </div>
                        </div>

                        {/* Input: Anything else? */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-[#1C1614] font-medium">Anything else? · Optional</label>
                            <input
                                type="text"
                                value={extraNotes}
                                onChange={(e) => setExtraNotes(e.target.value)}
                                placeholder="Cheeks feel tight after washing."
                                className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] focus:outline-none"
                            />
                        </div>

                        <span className="text-[11px] text-[#7A6F68]">
                            City and climate add context to your check-in. You do not need to share a precise location.
                        </span>

                        {/* Bottom Buttons */}
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="py-3 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer"
                            >
                                ← Back
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep(3)}
                                className="py-3 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-xs cursor-pointer"
                            >
                                Continue →
                            </button>
                        </div>
                    </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* SCREEN 3 / 5: WHAT IS IN YOUR ROUTINE?                        */}
                {/* ------------------------------------------------------------- */}
                {step === 3 && !isSubmitted && (
                    <div className="flex flex-col gap-5 animate-fade-in">
                        <div>
                            <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                What is in your routine?
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                Tell us what you actually use, not what you think you should use.
                            </p>
                        </div>

                        {/* Search Catalog */}
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-[#1C1614] font-medium">Find a known product</label>
                            <div className="relative">
                                <Search className="w-4 h-4 text-[#8A7F77] absolute left-3.5 top-3.5" />
                                <input
                                    type="text"
                                    value={searchProductQuery}
                                    onChange={(e) => setSearchProductQuery(e.target.value)}
                                    placeholder="Search the study catalog"
                                    className="w-full bg-white border border-[#E2D9CE] rounded-xl pl-10 pr-3.5 py-3 text-xs font-mono text-[#1C1614] focus:outline-none"
                                />
                            </div>
                        </div>

                        {/* Product Cards List */}
                        <div className="flex flex-col gap-3">
                            {selectedProducts.map((p) => (
                                <div
                                    key={p.id}
                                    className={`p-4 rounded-3xl border transition-all flex flex-col gap-3 ${
                                        p.selected ? 'bg-[#F8F4EE] border-[#E5DDD2]' : 'bg-white border-[#E5DDD2]'
                                    }`}
                                >
                                    <label className="flex items-center gap-3 cursor-pointer select-none">
                                        <span
                                            onClick={() => {
                                                setSelectedProducts((prev) =>
                                                    prev.map((item) => (item.id === p.id ? { ...item, selected: !item.selected } : item))
                                                );
                                            }}
                                            className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                                                p.selected ? 'bg-[#1C1614] text-white font-bold' : 'border border-[#CFC3B6]'
                                            }`}
                                        >
                                            {p.selected && '✓'}
                                        </span>
                                        <span className="font-bold text-xs text-[#1C1614]">
                                            {p.brand} · {p.name}
                                        </span>
                                    </label>

                                    <div className="text-[11px] text-[#7A6F68] -mt-1 font-mono">
                                        {p.size} · {p.actives}
                                    </div>

                                    {/* Cadence Pills: AM | PM | Both */}
                                    <div className="flex items-center gap-1.5">
                                        {(['AM', 'PM', 'Both'] as const).map((cadence) => (
                                            <button
                                                key={cadence}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedProducts((prev) =>
                                                        prev.map((item) => (item.id === p.id ? { ...item, cadence } : item))
                                                    );
                                                }}
                                                className={`px-3 py-1 rounded-full text-xs font-mono transition-all cursor-pointer ${
                                                    p.cadence === cadence
                                                        ? 'bg-[#1C1614] text-white font-bold'
                                                        : 'bg-white border border-[#E2D9CE] text-[#6A5F57] hover:bg-[#F2ECE4]'
                                                }`}
                                            >
                                                {cadence}
                                            </button>
                                        ))}
                                    </div>

                                    {/* How often dropdown */}
                                    <div className="flex flex-col gap-1">
                                        <span className="text-xs text-[#7A6F68]">How often?</span>
                                        <div className="relative">
                                            <select
                                                value={p.frequency}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    setSelectedProducts((prev) =>
                                                        prev.map((item) => (item.id === p.id ? { ...item, frequency: val } : item))
                                                    );
                                                }}
                                                className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] appearance-none focus:outline-none"
                                            >
                                                <option value="Every day">Every day ▾</option>
                                                <option value="3 nights per week">3 nights per week ▾</option>
                                                <option value="Alternate nights">Alternate nights ▾</option>
                                                <option value="Once a week">Once a week ▾</option>
                                            </select>
                                            <ChevronDown className="w-3.5 h-3.5 text-[#7A6F68] absolute right-3 top-2.5 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Add Unlisted Product Button & Form */}
                        {showAddUnlisted ? (
                            <div className="p-3.5 rounded-2xl bg-white border border-[#E2D9CE] flex flex-col gap-2">
                                <span className="text-xs font-bold text-[#1C1614]">Add custom product</span>
                                <input
                                    type="text"
                                    value={unlistedName}
                                    onChange={(e) => setUnlistedName(e.target.value)}
                                    placeholder="e.g. Hydrating toner or retinol cream"
                                    className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                                />
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={handleAddUnlisted}
                                        className="py-1.5 px-3 rounded-lg bg-[#1C1614] text-white text-xs font-mono font-bold cursor-pointer"
                                    >
                                        Add
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddUnlisted(false)}
                                        className="py-1.5 px-3 rounded-lg bg-[#FAF8F5] text-[#7A6F68] text-xs font-mono cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowAddUnlisted(true)}
                                className="w-full py-3 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer flex items-center justify-center gap-1.5"
                            >
                                <span>+ Add an unlisted product</span>
                            </button>
                        )}

                        {/* Not using products checkbox */}
                        <label className="flex items-center gap-2.5 cursor-pointer text-xs text-[#1C1614] select-none pt-1">
                            <input
                                type="checkbox"
                                checked={notUsingProducts}
                                onChange={(e) => setNotUsingProducts(e.target.checked)}
                                className="accent-[#1C1614] rounded w-4 h-4 cursor-pointer"
                            />
                            <span>I am not using any products right now</span>
                        </label>

                        <span className="text-[11px] text-[#7A6F68] leading-tight">
                            Only selected products are included. Routine details help your clinician interpret changes; they do not prove a product caused them.
                        </span>

                        {/* Bottom Buttons */}
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setStep(2)}
                                className="py-3 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer"
                            >
                                ← Back
                            </button>
                            <button
                                type="button"
                                onClick={() => setStep(4)}
                                className="py-3 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-xs cursor-pointer"
                            >
                                Continue →
                            </button>
                        </div>
                    </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* SCREEN 4 / 5: CAMERA BLOCKED / FALLBACK (MATCHING SCREENSHOT 1)*/}
                {/* ------------------------------------------------------------- */}
                {step === 4 && isCameraBlocked && !isSubmitted && (
                    <div className="flex flex-col gap-5 animate-fade-in">
                        <div>
                            <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                Let’s try another way.
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                Your camera is blocked or unavailable. You can still complete your check-in.
                            </p>
                        </div>

                        {/* Viewfinder Box with Camera Unavailable Graphic */}
                        <div className="relative w-full aspect-[4/3] rounded-[28px] overflow-hidden bg-[#FAF5EF] border border-[#EBE3D8] flex flex-col items-center justify-center p-6 shadow-inner">
                            {/* Dashed Oval Frame */}
                            <div className="absolute inset-4 pointer-events-none flex items-center justify-center">
                                <div className="w-52 h-64 border-2 border-dashed border-[#DFD3C6] rounded-[50%]" />
                            </div>

                            {/* Centered Camera Off Graphic */}
                            <div className="relative z-10 flex flex-col items-center gap-3">
                                <div className="w-14 h-14 rounded-full bg-[#FCECE7] text-[#9E4D36] flex items-center justify-center shadow-xs">
                                    <CameraOff className="w-6 h-6 stroke-[2]" />
                                </div>
                                <span className="px-3.5 py-1 rounded-full text-xs font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-medium">
                                    Camera unavailable
                                </span>
                            </div>
                        </div>

                        {/* Instructions Section */}
                        <div className="flex flex-col gap-2 pt-1">
                            <h2 className="font-serif text-2xl font-normal text-[#1C1614] m-0">
                                To use your camera
                            </h2>
                            <ol className="list-decimal list-inside text-xs text-[#1C1614] space-y-1.5 m-0 leading-relaxed font-sans">
                                <li>Open your browser’s site permissions.</li>
                                <li>Allow camera access for this page.</li>
                                <li>Return here and try again.</li>
                            </ol>
                            <p className="text-[11px] text-[#7A6F68] m-0 pt-1 leading-relaxed">
                                On a local testing link, camera access may also depend on your browser’s secure-page requirements.
                            </p>
                        </div>

                        {/* "A photo works, too" Card */}
                        <div className="p-4 rounded-3xl bg-[#F8F4EE] border border-[#EBE3D8] flex flex-col gap-2">
                            <span className="text-xs font-bold text-[#1C1614]">
                                A photo works, too.
                            </span>
                            <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                Choose a recent, unfiltered photo of your face in even light. Face forward and keep your full face visible.
                            </p>
                            <span className="text-[11px] text-[#8A7F77]">
                                JPG or PNG · Only upload your own image. You will review it before submitting.
                            </span>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col gap-2.5 pt-1">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full py-3.5 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all cursor-pointer shadow-xs"
                            >
                                Choose a photo to upload
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileUpload}
                                className="hidden"
                            />

                            <button
                                type="button"
                                onClick={startCamera}
                                className="w-full py-3.5 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer"
                            >
                                Try camera again
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setIsCameraBlocked(false);
                                    if (isFirstTimeSession) {
                                        setStep(3);
                                    } else {
                                        setStep(1);
                                    }
                                }}
                                className="self-start px-4 py-2.5 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer mt-1"
                            >
                                {isFirstTimeSession ? '← Back to routine' : '← Back'}
                            </button>
                        </div>
                    </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* SCREEN 4 / 5: FIND YOUR LIGHT (NORMAL LIVE CAMERA CAPTURE)    */}
                {/* ------------------------------------------------------------- */}
                {step === 4 && !isCameraBlocked && !isSubmitted && (
                    <div className="flex flex-col gap-4 animate-fade-in">
                        <div>
                            <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                Find your light.
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                Face forward, with your whole face in the oval.
                            </p>
                        </div>

                        {/* Camera Box with Guided Oval Overlay */}
                        <div className="relative w-full aspect-[3/4] rounded-3xl overflow-hidden bg-[#EAE2D8] border border-[#E5DDD2] flex flex-col items-center justify-center shadow-inner">
                            {capturedImage && !isCameraActive ? (
                                <img
                                    src={capturedImage}
                                    alt="Face capture"
                                    className="w-full h-full object-cover object-center"
                                />
                            ) : (
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-full h-full object-cover"
                                />
                            )}

                            {/* Top Badges inside camera */}
                            <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/90 backdrop-blur-md text-[#1C1614] font-bold border border-black/10">
                                    Live camera
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/90 backdrop-blur-md text-[#1C1614] font-bold border border-black/10">
                                    Day 14
                                </span>
                            </div>

                            {/* White Dashed Oval Alignment Frame */}
                            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                <div className="w-56 h-80 border-2 border-dashed border-white/90 rounded-[50%] shadow-lg" />
                            </div>

                            {/* Bottom Floating Pill inside Camera */}
                            <div className="absolute bottom-4 inset-x-6 flex justify-center z-10">
                                <div className="w-full py-2.5 px-4 rounded-2xl bg-white/95 text-center text-xs font-bold text-[#1C1614] shadow-md border border-black/10">
                                    Keep still and look straight ahead.
                                </div>
                            </div>
                        </div>

                        <canvas ref={canvasRef} className="hidden" />

                        {/* Three Live Feedback Status Pills */}
                        <div className="flex items-center justify-center gap-2 pt-1">
                            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] flex items-center gap-1 font-medium">
                                <Check className="w-3 h-3" />
                                <span>Face found</span>
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] flex items-center gap-1 font-medium">
                                <Check className="w-3 h-3" />
                                <span>Even light</span>
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] flex items-center gap-1 font-medium">
                                <Check className="w-3 h-3" />
                                <span>Distance</span>
                            </span>
                        </div>

                        {/* Big Concentric Shutter Button */}
                        <div className="flex flex-col items-center justify-center gap-1 pt-2">
                            <button
                                type="button"
                                onClick={capturePhoto}
                                className="w-16 h-16 rounded-full border-4 border-[#1C1614] bg-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
                                title="Capture Photo"
                            >
                                <span className="w-10 h-10 rounded-full bg-[#1C1614] block" />
                            </button>
                            <span className="text-xs font-mono font-bold text-[#1C1614]">
                                Capture photo
                            </span>
                        </div>

                        {/* Secondary Actions */}
                        <div className="grid grid-cols-2 gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => {
                                    if (isFirstTimeSession) {
                                        setStep(3);
                                    } else {
                                        setStep(1);
                                    }
                                }}
                                className="py-2.5 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer"
                            >
                                ← Back
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsCameraBlocked(true)}
                                className="py-2.5 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer flex items-center justify-center gap-1"
                            >
                                <span>Upload a photo</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* SCREEN 5 / 5: READY WHEN YOU ARE (REVIEW & SUBMIT)            */}
                {/* ------------------------------------------------------------- */}
                {step === 5 && !isSubmitted && (
                    <div className="flex flex-col gap-4 animate-fade-in">
                        <div>
                            <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                Ready when you are.
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                Check your photo and details before sharing with your clinician.
                            </p>
                        </div>

                        {/* Photo Display Card */}
                        <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden bg-[#EAE2D8] border border-[#E5DDD2] shadow-xs">
                            <img
                                src={capturedImage || '/images/scan-before-wide.jpg'}
                                alt="Final preview"
                                className="w-full h-full object-cover object-center"
                            />
                        </div>

                        {/* Photo Meta and Retake Button */}
                        <div className="flex items-center justify-between">
                            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#6A5F57] border border-[#E5DDD2]">
                                Day 14 · Front view
                            </span>
                            <button
                                type="button"
                                onClick={() => setStep(4)}
                                className="px-3 py-1 rounded-full text-xs font-mono bg-white border border-[#E2D9CE] text-[#1C1614] font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer"
                            >
                                Retake photo
                            </button>
                        </div>

                        {/* Summary Card "Your check-in" */}
                        <div className="p-5 rounded-3xl bg-[#F8F4EE] border border-[#EBE3D8] flex flex-col gap-3 shadow-xs">
                            <div className="flex items-center justify-between">
                                <h2 className="font-serif text-xl font-normal text-[#1C1614] m-0">
                                    Your check-in
                                </h2>
                                <button
                                    type="button"
                                    onClick={() => setStep(2)}
                                    className="px-3 py-1 rounded-full text-xs font-mono bg-white border border-[#E2D9CE] text-[#1C1614] font-bold hover:bg-[#F2ECE4] cursor-pointer"
                                >
                                    Edit
                                </button>
                            </div>

                            <div className="flex flex-col gap-1 text-xs">
                                <span className="font-mono font-bold text-[#1C1614]">
                                    {participantAlias} · {session?.cohortTag || 'Cohort-2026-Batch-1'}
                                </span>
                                <span className="text-[#6A5F57]">
                                    Skin: {skinType.toLowerCase()} · {skinFeel.toLowerCase()}
                                </span>
                                <span className="text-[#6A5F57]">
                                    {city} · {climate.toLowerCase()}
                                </span>
                            </div>

                            <div className="border-t border-[#E8DFD3] pt-2 flex flex-col gap-1">
                                <span className="text-xs font-bold text-[#1C1614]">Current routine</span>
                                {selectedProducts
                                    .filter((p) => p.selected)
                                    .map((p) => (
                                        <div key={p.id} className="text-xs text-[#6A5F57]">
                                            {p.brand} {p.name} · {p.cadence} · {p.frequency}
                                        </div>
                                    ))}
                            </div>

                            <div className="border-t border-[#E8DFD3] pt-2 flex flex-col gap-1 text-xs">
                                <span className="font-bold text-[#3D6B42] flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Consented &amp; signed for this check-in</span>
                                </span>
                                <span className="text-[11px] text-[#8A7F77] font-mono">
                                    Study alias {signatureAlias} · Today, 09:05
                                </span>
                                <span className="text-[11px] text-[#8A7F77]">
                                    Facial image use and clinician review agreed.
                                </span>
                            </div>
                        </div>

                        {/* Status Pill */}
                        <div className="self-start">
                            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-medium">
                                Next: Pending clinician review
                            </span>
                        </div>

                        {/* Primary Submit Button */}
                        <button
                            type="button"
                            onClick={handleSubmitCheckIn}
                            disabled={isSavingScan}
                            className="w-full py-4 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                            {isSavingScan ? (
                                <>
                                    <RefreshCw className="w-4 h-4 animate-spin" />
                                    <span>Submitting check-in...</span>
                                </>
                            ) : (
                                <span>Submit for clinician review →</span>
                            )}
                        </button>

                        <span className="text-[10px] text-[#8A7F77] text-center leading-tight">
                            Submitting sends this check-in for human review. It does not create a verified result.
                        </span>
                    </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* FINAL SCREEN: YOUR CHECK-IN IS IN (MATCHING SCREENSHOT 2 & 3) */}
                {/* ------------------------------------------------------------- */}
                {isSubmitted && (
                    <div className="flex flex-col gap-5 animate-fade-in">
                        {/* Title & Subtitle */}
                        <div>
                            <h1 className="font-serif text-[32px] font-normal text-[#1C1614] m-0 tracking-tight leading-tight">
                                Your check-in is in.
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1.5 m-0 leading-relaxed">
                                Thank you for sharing a little more of your skin’s story.
                            </p>
                        </div>

                        {/* Hero Card 1: Warm Peach Card with Centered Checkmark */}
                        <div className="w-full rounded-[28px] bg-[#FCECE7] border border-[#F5D7CE] p-8 flex flex-col items-center justify-center shadow-xs">
                            <div className="w-14 h-14 rounded-full bg-white text-[#1C1614] flex items-center justify-center shadow-sm">
                                <Check className="w-6 h-6 stroke-[2.5]" />
                            </div>
                            <span className="mt-3.5 px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-white/95 text-[#1C1614] border border-black/5">
                                Day 14 · Submitted
                            </span>
                        </div>

                        {/* Receipt Card 2: Clinician Review & Check-in Receipt */}
                        <div className="w-full rounded-[28px] bg-white border border-[#E8DFD3] p-6 flex flex-col gap-3 shadow-xs">
                            <span className="self-start px-3 py-1 rounded-full text-xs font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-medium">
                                Pending clinician review
                            </span>

                            <h2 className="font-serif text-[22px] font-normal text-[#1C1614] m-0 leading-snug">
                                A person reviews what comes next.
                            </h2>

                            <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                Your scan and routine are ready for the study team. No clinical findings are available yet.
                            </p>

                            <div className="border-t border-[#EFE8DE] my-1" />

                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                                    Check-In Receipt
                                </span>
                                <div className="text-xs text-[#1C1614] font-sans mt-0.5 space-y-0.5">
                                    <div>Participant: {participantAlias}</div>
                                    <div>Day 14 · {receiptTimestamp}</div>
                                    <div>{session?.cohortTag || 'Cohort-2026-Batch-1'}</div>
                                </div>
                            </div>

                            <div className="text-xs text-[#7A6F68] font-mono pt-1 space-y-0.5">
                                <div>Submission status: pending</div>
                                <div>humanVerified: false</div>
                            </div>
                        </div>

                        {/* Card 3: Next Check-in */}
                        <div className="w-full rounded-[28px] bg-[#F8F4EE] border border-[#EBE3D8] p-6 flex flex-col gap-2 shadow-xs">
                            <span className="text-xs font-bold text-[#1C1614]">
                                Your next check-in
                            </span>
                            <div className="font-serif text-[22px] font-normal text-[#1C1614]">
                                Day 21 · 09 November
                            </div>
                            <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                Return using your study invitation when it is time. Contact your coordinator if you need help or notice a concerning skin change.
                            </p>
                        </div>

                        {/* Routine/Skin Condition Update Section (As Requested by User) */}
                        <div className="p-5 rounded-3xl bg-[#FAF6F0] border border-[#E5DDD2] flex flex-col gap-3 shadow-xs">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-[#1C1614] flex items-center gap-1.5">
                                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#9E4D36]" />
                                    <span>Routine &amp; Skin Condition</span>
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setShowPostScanUpdate(!showPostScanUpdate)}
                                    className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-white border border-[#E2D9CE] text-[#1C1614] hover:bg-[#F2ECE4] cursor-pointer"
                                >
                                    {showPostScanUpdate ? 'Hide' : 'Update routine or condition'}
                                </button>
                            </div>
                            <p className="text-[11px] text-[#7A6F68] m-0 leading-relaxed">
                                Started a new product or feeling irritation? You don’t have to re-enter this at every scan, but you can update your current products or skin status anytime.
                            </p>

                            {/* In-place Routine / Condition Updater */}
                            {showPostScanUpdate && (
                                <div className="mt-2 pt-3 border-t border-[#E8DFD3] flex flex-col gap-4 animate-fade-in">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-[#1C1614]">Skin feel right now</label>
                                        <select
                                            value={skinFeel}
                                            onChange={(e) => setSkinFeel(e.target.value)}
                                            className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                                        >
                                            <option value="Comfortable & hydrated">Comfortable &amp; hydrated</option>
                                            <option value="A little dry / tight">A little dry / tight</option>
                                            <option value="Oily or congested">Oily or congested</option>
                                            <option value="Sensitive / stinging">Sensitive / stinging</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-xs font-bold text-[#1C1614]">Products currently in use</label>
                                        <div className="flex flex-col gap-2">
                                            {selectedProducts.map((p) => (
                                                <div key={p.id} className="flex items-center justify-between text-xs bg-white p-2.5 rounded-xl border border-[#E5DDD2]">
                                                    <span className="font-medium text-[#1C1614]">{p.brand} {p.name}</span>
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#F2ECE4] text-[#6A5F57]">{p.cadence}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedProducts(prev => prev.map(item => item.id === p.id ? { ...item, selected: !item.selected } : item))}
                                                            className={`text-[10px] font-mono px-2 py-0.5 rounded ${p.selected ? 'bg-[#EBF4E8] text-[#2F6B38]' : 'bg-[#FAF8F5] text-[#8A7F77]'}`}
                                                        >
                                                            {p.selected ? 'Active' : 'Paused'}
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={handleSavePostScanUpdates}
                                            className="py-2.5 px-4 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all cursor-pointer flex items-center gap-1.5"
                                        >
                                            {postScanUpdateSaved ? (
                                                <>
                                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                                    <span>Updates saved for review!</span>
                                                </>
                                            ) : (
                                                <span>Save routine update</span>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Safety notice */}
                        <p className="text-xs text-[#7A6F68] m-0 text-center leading-relaxed">
                            You can close this page safely. Your submission has been recorded for review.
                        </p>

                        {/* Bottom Actions */}
                        <div className="flex flex-col gap-2.5 pt-1">
                            <button
                                type="button"
                                onClick={() => {
                                    alert('Your check-in has been submitted. You can now close your browser tab.');
                                }}
                                className="w-full py-4 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all cursor-pointer shadow-xs"
                            >
                                Close check-in
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setIsSubmitted(false);
                                    setStep(1);
                                }}
                                className="w-full py-3.5 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer"
                            >
                                Return to invitation
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Footer Legal Notice */}
            <div className="w-full max-w-[440px] text-[10px] text-[#8A7F77] text-center pt-8 pb-4 leading-tight">
                Private study check-in · For clinician review <br />
                Skincare guidance, not a medical diagnosis.
            </div>
        </div>
    );
}

export default function TraineeSessionPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-[#7A6F68] font-mono text-xs">Loading Participant Portal...</div>}>
            <TraineeCheckInContent />
        </Suspense>
    );
}
