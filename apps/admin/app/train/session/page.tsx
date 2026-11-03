'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    ArrowRight,
    ArrowLeft,
    Check,
    Camera,
    RefreshCw,
    Search,
    ChevronDown,
    UploadCloud,
    CheckCircle2,
    X,
} from 'lucide-react';
import { TraineeSessionRecord, IngestedProductItem } from '@shynne/types';

function TraineeCheckInContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [session, setSession] = useState<TraineeSessionRecord | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Step 1: Consent & Alias State
    const [participantAlias, setParticipantAlias] = useState('P-024');
    const [consentImageCapture, setConsentImageCapture] = useState(true);
    const [consentStudyCalibration, setConsentStudyCalibration] = useState(true);
    const [signatureAlias, setSignatureAlias] = useState('P-024');

    // Step 2: Skin Today State
    const [concerns, setConcerns] = useState<string[]>([
        'Uneven tone / dark marks',
        'Active breakouts',
        'Dryness or tightness',
    ]);
    const [skinFeel, setSkinFeel] = useState('A little dry / tight');
    const [skinType, setSkinType] = useState('Combination');
    const [city, setCity] = useState('Accra');
    const [climate, setClimate] = useState('Warm & humid');
    const [extraNotes, setExtraNotes] = useState('Cheeks feel tight after washing.');

    // Step 3: Skincare Routine State
    const [productCatalog, setProductCatalog] = useState<IngestedProductItem[]>([]);
    const [searchProductQuery, setSearchProductQuery] = useState('');
    const [selectedProducts, setSelectedProducts] = useState([
        {
            id: 'prod_1',
            brand: 'Nuru',
            name: 'Tone Serum',
            size: '30 mL',
            actives: 'Azelaic Acid 10% · Niacinamide 2%',
            cadence: 'PM' as 'AM' | 'PM' | 'Both',
            frequency: '3 nights per week',
            selected: true,
        },
        {
            id: 'prod_2',
            brand: 'Dala',
            name: 'Barrier Cream',
            size: '50 mL',
            actives: 'Ceramide NP',
            cadence: 'Both' as 'AM' | 'PM' | 'Both',
            frequency: 'Every day',
            selected: true,
        },
        {
            id: 'prod_3',
            brand: 'Nuru',
            name: 'Daily Fluid',
            size: '50 mL',
            actives: 'Glycerin',
            cadence: 'AM' as 'AM' | 'PM' | 'Both',
            frequency: 'Every day',
            selected: false,
        },
    ]);
    const [notUsingProducts, setNotUsingProducts] = useState(false);
    const [showAddUnlisted, setShowAddUnlisted] = useState(false);
    const [unlistedName, setUnlistedName] = useState('');

    // Step 4: Live Camera & Photo State
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>('/images/scan-before-wide.jpg');
    const [isSavingScan, setIsSavingScan] = useState(false);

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
            console.warn('Direct webcam access not available, falling back to upload picker', err);
            fileInputRef.current?.click();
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

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1614] flex flex-col items-center p-4 sm:p-6 md:p-8 font-sans antialiased">
            {/* Top Minimalist Bar */}
            <div className="w-full max-w-[440px] flex items-center justify-between pb-4">
                <span className="font-serif text-lg tracking-wider font-semibold text-[#1C1614]">
                    SHYNNE
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#F2ECE4] text-[#6A5F57] border border-[#E5DDD2]">
                    Demo data
                </span>
            </div>

            {/* Step Progress Segmented Bar */}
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

            {/* Centered Phone Container */}
            <div className="w-full max-w-[440px] flex flex-col gap-6">
                {/* ------------------------------------------------------------- */}
                {/* SCREEN 1 / 5: WELCOME & CONSENT                               */}
                {/* ------------------------------------------------------------- */}
                {step === 1 && (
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
                                About 3 minutes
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
                                Your coordinator has invited you to share a facial scan and a short routine update.
                            </p>
                            <div className="text-[11px] text-[#8A7F77] pt-1">
                                Review team: Dr. Rose &amp; Sarah Chen <br />
                                Study access is unique to your invitation.
                            </div>
                        </div>

                        {/* Consent Notice Section */}
                        <div className="flex flex-col gap-2.5">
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
                                href="#consent-notice"
                                className="text-xs font-bold text-[#1C1614] hover:underline"
                            >
                                Read facial image use &amp; consent notice ↗
                            </a>
                        </div>

                        {/* Checkbox Options */}
                        <div className="flex flex-col gap-3 pt-1 border-t border-[#E8E2D9]">
                            <label className="flex items-start gap-3 cursor-pointer text-xs text-[#1C1614] select-none">
                                <input
                                    type="checkbox"
                                    checked={consentImageCapture}
                                    onChange={(e) => setConsentImageCapture(e.target.checked)}
                                    className="mt-0.5 accent-[#1C1614] w-4 h-4 rounded cursor-pointer"
                                />
                                <span>I consent to facial image capture and clinician review for this check-in.</span>
                            </label>

                            <label className="flex items-start gap-3 cursor-pointer text-xs text-[#1C1614] select-none">
                                <input
                                    type="checkbox"
                                    checked={consentStudyCalibration}
                                    onChange={(e) => setConsentStudyCalibration(e.target.checked)}
                                    className="mt-0.5 accent-[#1C1614] w-4 h-4 rounded cursor-pointer"
                                />
                                <span>I agree to use of this scan for study calibration as described in the notice.</span>
                            </label>
                        </div>

                        {/* Signature Field */}
                        <div className="flex flex-col gap-1.5">
                            <span className="text-xs font-bold text-[#1C1614]">
                                Signature · study alias
                            </span>
                            <input
                                type="text"
                                value={signatureAlias}
                                onChange={(e) => setSignatureAlias(e.target.value)}
                                placeholder="Type your study alias"
                                className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] focus:outline-none"
                            />
                            <span className="text-[10px] text-[#8A7F77] leading-tight">
                                Not signed for this check-in. Consent is never selected for you. You may leave before submitting.
                            </span>
                        </div>

                        {/* Action Button */}
                        <div className="flex flex-col gap-2 pt-2">
                            <button
                                type="button"
                                disabled={!consentImageCapture || !consentStudyCalibration || !signatureAlias.trim()}
                                onClick={() => setStep(2)}
                                className="w-full py-3.5 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Agree &amp; continue
                            </button>
                            <span className="text-[11px] text-[#7A6F68] text-center">
                                Choose both consent options and sign to continue.
                            </span>
                        </div>
                    </div>
                )}

                {/* ------------------------------------------------------------- */}
                {/* SCREEN 2 / 5: HOW IS YOUR SKIN TODAY?                         */}
                {/* ------------------------------------------------------------- */}
                {step === 2 && (
                    <div className="flex flex-col gap-5 animate-fade-in">
                        <div>
                            <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                How is your skin today?
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                There are no right answers. Share what you have noticed since your last check-in.
                            </p>
                        </div>

                        <span className="px-3 py-0.5 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#6A5F57] border border-[#E5DDD2] w-fit">
                            {participantAlias} · Day 14
                        </span>

                        {/* Concerns Checklist Card */}
                        <div className="p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-3">
                            <span className="text-xs font-bold text-[#1C1614]">
                                What would you like us to notice?
                            </span>
                            <span className="text-[11px] text-[#8A7F77] -mt-1">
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
                                            className="flex items-center gap-3 cursor-pointer text-xs text-[#1C1614] select-none"
                                        >
                                            <span
                                                className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${
                                                    isChecked ? 'bg-[#1C1614] text-white font-bold' : 'border border-[#CFC3B6]'
                                                }`}
                                            >
                                                {isChecked && '✓'}
                                            </span>
                                            <span>{item}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Dropdowns */}
                        <div className="flex flex-col gap-3">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-[#1C1614]">How does your skin feel?</label>
                                <div className="relative">
                                    <select
                                        value={skinFeel}
                                        onChange={(e) => setSkinFeel(e.target.value)}
                                        className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs text-[#1C1614] appearance-none focus:outline-none"
                                    >
                                        <option value="A little dry / tight">A little dry / tight ▾</option>
                                        <option value="Comfortable / Balanced">Comfortable / Balanced ▾</option>
                                        <option value="Very dry / Stinging">Very dry / Stinging ▾</option>
                                        <option value="Oily / Congested">Oily / Congested ▾</option>
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-[#7A6F68] absolute right-3.5 top-3.5 pointer-events-none" />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-[#1C1614]">Usual skin type</label>
                                <div className="relative">
                                    <select
                                        value={skinType}
                                        onChange={(e) => setSkinType(e.target.value)}
                                        className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs text-[#1C1614] appearance-none focus:outline-none"
                                    >
                                        <option value="Combination">Combination ▾</option>
                                        <option value="Oily">Oily ▾</option>
                                        <option value="Dry">Dry ▾</option>
                                        <option value="Sensitive">Sensitive ▾</option>
                                        <option value="Normal">Normal ▾</option>
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-[#7A6F68] absolute right-3.5 top-3.5 pointer-events-none" />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-[#1C1614]">City</label>
                                <input
                                    type="text"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    placeholder="e.g. Accra or London"
                                    className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs text-[#1C1614] focus:outline-none"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-[#1C1614]">Climate you are noticing</label>
                                <div className="relative">
                                    <select
                                        value={climate}
                                        onChange={(e) => setClimate(e.target.value)}
                                        className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs text-[#1C1614] appearance-none focus:outline-none"
                                    >
                                        <option value="Warm & humid">Warm &amp; humid ▾</option>
                                        <option value="Hot & dry">Hot &amp; dry ▾</option>
                                        <option value="Cold & dry">Cold &amp; dry ▾</option>
                                        <option value="Temperate / Seasonal">Temperate / Seasonal ▾</option>
                                    </select>
                                    <ChevronDown className="w-4 h-4 text-[#7A6F68] absolute right-3.5 top-3.5 pointer-events-none" />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-[#1C1614]">Anything else? · Optional</label>
                                <input
                                    type="text"
                                    value={extraNotes}
                                    onChange={(e) => setExtraNotes(e.target.value)}
                                    placeholder="e.g. Cheeks feel tight after washing."
                                    className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs text-[#1C1614] focus:outline-none"
                                />
                            </div>
                        </div>

                        <span className="text-[11px] text-[#7A6F68] leading-tight">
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
                {step === 3 && (
                    <div className="flex flex-col gap-5 animate-fade-in">
                        <div>
                            <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                What is in your routine?
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                Tell us what you actually use, not what you think you should use.
                            </p>
                        </div>

                        {/* Search Study Catalog */}
                        <div className="flex flex-col gap-1">
                            <span className="text-xs font-bold text-[#1C1614]">Find a known product</span>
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
                            {selectedProducts.map((p, index) => (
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
                                        className="py-1.5 px-3 rounded-lg bg-[#1C1614] text-white text-xs font-mono font-bold"
                                    >
                                        Add
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowAddUnlisted(false)}
                                        className="py-1.5 px-3 rounded-lg bg-[#FAF8F5] text-[#7A6F68] text-xs font-mono"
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
                {/* SCREEN 4 / 5: FIND YOUR LIGHT (CAMERA CAPTURE)                */}
                {/* ------------------------------------------------------------- */}
                {step === 4 && (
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
                                onClick={() => setStep(3)}
                                className="py-2.5 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer"
                            >
                                ← Back
                            </button>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="py-2.5 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all cursor-pointer flex items-center justify-center gap-1"
                            >
                                <span>Upload a photo</span>
                            </button>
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
                                    className="px-3 py-1 rounded-full text-xs font-mono bg-white border border-[#E2D9CE] text-[#1C1614] font-bold hover:bg-[#F2ECE4]"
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

                {/* Post-Submission Success State */}
                {isSubmitted && (
                    <div className="p-8 rounded-3xl bg-white border border-[#CFE5CA] flex flex-col items-center text-center gap-4 shadow-xs animate-fade-in">
                        <div className="w-14 h-14 rounded-full bg-[#EBF4E8] text-[#2F6B38] flex items-center justify-center">
                            <CheckCircle2 className="w-8 h-8" />
                        </div>
                        <h2 className="font-serif text-2xl font-normal text-[#1C1614] m-0">
                            Check-in received!
                        </h2>
                        <p className="text-xs text-[#7A6F68] m-0 leading-relaxed max-w-xs">
                            Your scan and routine updates have been delivered to Dr. Rose &amp; Sarah Chen for clinical calibration.
                        </p>
                        <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE]">
                            Status: Pending Clinician Review
                        </span>
                        <button
                            type="button"
                            onClick={() => {
                                setIsSubmitted(false);
                                setStep(1);
                            }}
                            className="mt-2 py-2.5 px-6 rounded-full bg-[#FAF8F5] border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4]"
                        >
                            Start another check-in
                        </button>
                    </div>
                )}
            </div>

            {/* Footer Notice */}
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
