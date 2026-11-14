'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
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
    Clock,
    Sparkles,
    ShieldCheck,
    History,
    FileText,
    AlertCircle,
    User,
    CheckCircle,
    RotateCw,
    ChevronRight,
    Layers,
    Activity,
} from 'lucide-react';
import { TraineeSessionRecord, IngestedProductItem, ScanRecord } from '@shynne/types';
import { ShynneLogo } from '../../components/shynne-logo';

function TraineeCheckInContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    // Navigation View: 'hub' (Home Base) vs 'checkin' (Scan Flow) vs 'routine_manager'
    const [view, setView] = useState<'hub' | 'checkin' | 'routine_manager'>('hub');

    const [session, setSession] = useState<TraineeSessionRecord | null>(null);
    const [scans, setScans] = useState<ScanRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
    const [isSubmitted, setIsSubmitted] = useState(false);

    // Camera & Multi-Angle Scan State
    const [isCameraBlocked, setIsCameraBlocked] = useState(false);
    const [isCameraActive, setIsCameraActive] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

    // 3 Angles: front (center), left (45°), right (45°)
    const [currentAngle, setCurrentAngle] = useState<'front' | 'left' | 'right'>('front');
    const [scanAngles, setScanAngles] = useState<{ front?: string; left?: string; right?: string }>({});
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [isSavingScan, setIsSavingScan] = useState(false);

    // Immediate Post-Scan AI Results
    const [submittedScanResult, setSubmittedScanResult] = useState<ScanRecord | null>(null);

    // Home Hub Past Scan Inspection Modal
    const [inspectedScan, setInspectedScan] = useState<ScanRecord | null>(null);
    const [inspectedAngle, setInspectedAngle] = useState<'front' | 'left' | 'right'>('front');

    // Step 1: Consent & Alias State
    const [participantAlias, setParticipantAlias] = useState('');
    const [consentImageCapture, setConsentImageCapture] = useState(true);
    const [consentStudyCalibration, setConsentStudyCalibration] = useState(true);
    const [signatureAlias, setSignatureAlias] = useState('');

    // Step 2: Skin Today State (Preserved exactly as requested)
    const [concerns, setConcerns] = useState<string[]>([]);
    const [skinFeel, setSkinFeel] = useState('');
    const [skinType, setSkinType] = useState('');
    const [city, setCity] = useState('');
    const [climate, setClimate] = useState('Warm & humid');
    const [extraNotes, setExtraNotes] = useState('');

    // Step 3: Skincare Routine & Autocomplete State
    const [productCatalog, setProductCatalog] = useState<IngestedProductItem[]>([]);
    const [searchProductQuery, setSearchProductQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);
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
    const [isSavingRoutine, setIsSavingRoutine] = useState(false);
    const [routineSaveSuccess, setRoutineSaveSuccess] = useState(false);

    // Formatted timestamp for receipt
    const [receiptTimestamp, setReceiptTimestamp] = useState('');

    // Fetch participant session & past scans
    const loadParticipantData = async () => {
        if (!token) {
            setIsLoading(false);
            return;
        }

        try {
            const res = await fetch(`/api/trainees?token=${encodeURIComponent(token)}`);
            const json = await res.json();
            if (json?.data) {
                const sess: TraineeSessionRecord = json.data;
                setSession(sess);
                if (sess.traineeName) {
                    setParticipantAlias(sess.traineeName);
                    setSignatureAlias(sess.traineeName);
                }

                // If session has savedRoutine, populate selected products
                if (sess.savedRoutine && sess.savedRoutine.length > 0) {
                    setSelectedProducts(
                        sess.savedRoutine.map((item, idx) => ({
                            id: `saved_${idx}_${Date.now()}`,
                            brand: item.brand,
                            name: item.name,
                            size: 'Full size',
                            actives: 'User reported',
                            cadence: item.cadence || 'Both',
                            frequency: item.frequency || 'Every day',
                            selected: true,
                        }))
                    );
                }

                // Fetch past scans for this participant (lookup by traineeId, token, or traineeName)
                const lookupId = sess.traineeId || sess.token || sess.traineeName;
                if (lookupId) {
                    const scansRes = await fetch(`/api/scans?userId=${encodeURIComponent(lookupId)}&token=${encodeURIComponent(sess.token)}`);
                    const scansJson = await scansRes.json();
                    if (scansJson?.data) {
                        setScans(scansJson.data);
                    }
                }
            }
        } catch (err) {
            console.error('Failed to load participant data', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadParticipantData();

        fetch('/api/products')
            .then((r) => r.json())
            .then((json) => {
                if (json?.data) setProductCatalog(json.data);
            })
            .catch(() => {});
    }, [token]);

    // Calculate dynamic study day
    const dynamicDay = React.useMemo(() => {
        if (!session) return 1;
        if (scans.length === 0) return 1;

        // Calculate based on registration timeline or progressive milestone
        const start = new Date(session.createdAt).getTime();
        const diffDays = Math.floor((Date.now() - start) / (1000 * 60 * 60 * 24));
        const progressiveDay = (scans.length * 7) + 1;
        return Math.max(progressiveDay, diffDays + 1);
    }, [session, scans]);

    const isFirstTime = scans.length === 0 && !session?.legalConsentAccepted;

    // Filter matching products for real-time autocomplete search
    const matchingProducts = React.useMemo(() => {
        const q = searchProductQuery.trim().toLowerCase();
        if (!q) return [];

        return productCatalog
            .filter((p) => {
                const brandMatch = p.brand.toLowerCase().includes(q);
                const nameMatch = p.productName.toLowerCase().includes(q);
                const activeMatch = p.activeIngredients?.some((a) =>
                    a.name.toLowerCase().includes(q) || a.targetConcern?.toLowerCase().includes(q)
                );
                return brandMatch || nameMatch || activeMatch;
            })
            .slice(0, 6);
    }, [searchProductQuery, productCatalog]);

    // Autocomplete select handler
    const handleSelectProduct = (product: IngestedProductItem) => {
        const activesSummary = product.activeIngredients
            ?.map((a) => a.name)
            .join(', ') || 'Active skincare formula';

        // Check if already added
        if (selectedProducts.some((p) => p.name.toLowerCase() === product.productName.toLowerCase())) {
            setSearchProductQuery('');
            return;
        }

        setSelectedProducts((prev) => [
            ...prev,
            {
                id: product.id || `prod_${Date.now()}`,
                brand: product.brand,
                name: product.productName,
                size: product.bottleSize || 'Standard',
                actives: activesSummary,
                cadence: product.usageCadence || 'Both',
                frequency: 'Every day',
                selected: true,
            },
        ]);
        setSearchProductQuery('');
        setNotUsingProducts(false);
    };

    // Add custom product if not in autocomplete list
    const handleAddCustomProduct = () => {
        if (!searchProductQuery.trim()) return;

        setSelectedProducts((prev) => [
            ...prev,
            {
                id: `custom_${Date.now()}`,
                brand: 'Custom',
                name: searchProductQuery.trim(),
                size: 'Formula',
                actives: 'Self-reported active',
                cadence: 'Both',
                frequency: 'Every day',
                selected: true,
            },
        ]);
        setSearchProductQuery('');
        setNotUsingProducts(false);
    };

    // Save Routine directly to DB
    const handleSaveRoutineToDatabase = async () => {
        if (!session?.sessionId) return;
        setIsSavingRoutine(true);
        setRoutineSaveSuccess(false);

        try {
            const formatted = selectedProducts
                .filter((p) => p.selected)
                .map((p) => ({
                    brand: p.brand,
                    name: p.name,
                    cadence: p.cadence,
                    frequency: p.frequency,
                }));

            const res = await fetch(`/api/trainees/${session.sessionId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'update_routine',
                    token: session.token,
                    routine: formatted,
                }),
            });

            if (res.ok) {
                setRoutineSaveSuccess(true);
                setTimeout(() => {
                    setRoutineSaveSuccess(false);
                    setView('hub');
                }, 1200);
            }
        } catch (err) {
            console.error('Failed to save routine', err);
        } finally {
            setIsSavingRoutine(false);
        }
    };

    // Camera Handlers
    const startCamera = async () => {
        setIsCameraBlocked(false);
        setCameraError(null);
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setIsCameraBlocked(true);
                setCameraError('Camera API is not supported on this browser. Please use photo upload.');
                return;
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 1280 },
                    height: { ideal: 960 },
                },
                audio: false,
            });

            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.play().catch(() => {});
            }
            setCameraStream(stream);
            setIsCameraActive(true);
        } catch (err: any) {
            console.warn('Camera blocked or unavailable', err);
            setIsCameraBlocked(true);
            setCameraError(err?.message || 'Camera access denied or busy. Please upload a selfie photo.');
        }
    };

    const stopCamera = () => {
        if (cameraStream) {
            cameraStream.getTracks().forEach((track) => track.stop());
            setCameraStream(null);
        }
        setIsCameraActive(false);
    };

    // Auto-manage camera when on step 4
    useEffect(() => {
        if (view === 'checkin' && step === 4 && !isCameraBlocked) {
            // Keep camera running if current angle not yet captured or user wants to retake
            if (!scanAngles[currentAngle]) {
                startCamera();
            }
        } else if (step !== 4 || view !== 'checkin') {
            stopCamera();
        }
        return () => {
            stopCamera();
        };
    }, [view, step, currentAngle, scanAngles, isCameraBlocked]);

    // Capture photo for the current angle (Front, Left Profile, Right Profile)
    const capturePhoto = () => {
        setCameraError(null);
        if (!videoRef.current || !canvasRef.current) {
            setCameraError('Video stream not ready. Please tap again or upload.');
            return;
        }

        const video = videoRef.current;
        const canvas = canvasRef.current;

        if (!video.videoWidth || !video.videoHeight) {
            setCameraError('Camera stream is still initializing. Please wait a moment.');
            return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            // Mirror image for natural front-facing selfie
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

            const nextAngles = { ...scanAngles, [currentAngle]: dataUrl };
            setScanAngles(nextAngles);
            setCapturedImage(nextAngles.front || dataUrl);

            // Progressive auto-advance through angles: front -> left -> right -> step 5
            if (currentAngle === 'front') {
                setCurrentAngle('left');
            } else if (currentAngle === 'left') {
                setCurrentAngle('right');
            } else {
                stopCamera();
                setStep(5);
            }
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    const dataUrl = event.target.result as string;
                    const nextAngles = { ...scanAngles, [currentAngle]: dataUrl };
                    setScanAngles(nextAngles);
                    setCapturedImage(nextAngles.front || dataUrl);
                    setIsCameraBlocked(false);
                    setCameraError(null);

                    // If all 3 are filled, or if front was just uploaded, progress
                    if (currentAngle === 'front' && !nextAngles.left) {
                        setCurrentAngle('left');
                    } else if (currentAngle === 'left' && !nextAngles.right) {
                        setCurrentAngle('right');
                    } else {
                        stopCamera();
                        setStep(5);
                    }
                }
            };
            reader.readAsDataURL(file);
        }
    };

    // Toggle skin concerns (Preserved from original)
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

    // Launch Check-In Flow
    const handleStartCheckIn = () => {
        // If already consented or has previous scan, skip step 1 directly to step 2 (Skin Today)
        if (session?.legalConsentAccepted || scans.length > 0) {
            setStep(2);
        } else {
            setStep(1);
        }
        setCapturedImage(null);
        setScanAngles({});
        setCurrentAngle('front');
        setSubmittedScanResult(null);
        setIsSubmitted(false);
        setView('checkin');
    };

    // Submit Check-In
    const handleSubmitCheckIn = async () => {
        const primaryImage = scanAngles.front || Object.values(scanAngles)[0] || capturedImage;
        if (!primaryImage) {
            alert('Please take or upload at least your front facial photo to complete your check-in.');
            setStep(4);
            return;
        }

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

            const now = new Date();
            const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
            const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
            setReceiptTimestamp(`${dateStr} · ${timeStr}`);

            // Submit actual multi-angle scan
            const res = await fetch('/api/scans', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: participantAlias,
                    traineeId: session?.traineeId,
                    token: session?.token,
                    cohortTag: session?.cohortTag || 'Cohort-2026-Batch-1',
                    imageUrl: primaryImage,
                    images: scanAngles,
                    concerns,
                    activeRegimen,
                    routineSummary,
                    dayNumber: dynamicDay,
                }),
            });

            if (res.ok) {
                const scanJson = await res.json();
                if (scanJson?.data) {
                    setSubmittedScanResult(scanJson.data);
                }

                // If this was first consent, mark consent accepted in DB
                if (session?.sessionId && !session.legalConsentAccepted) {
                    await fetch(`/api/trainees/${session.sessionId}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'accept_consent', token: session.token }),
                    });
                }

                // Increment scan count and save routine
                if (session?.sessionId && session?.token) {
                    await fetch(`/api/trainees/${session.sessionId}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            action: 'increment_count',
                            token: session.token,
                            routine: selectedProducts.map((p) => ({
                                brand: p.brand,
                                name: p.name,
                                cadence: p.cadence,
                                frequency: p.frequency,
                            })),
                        }),
                    });
                }

                setIsSubmitted(true);
                // Refresh past scans in background
                loadParticipantData();
            }
        } catch (err) {
            console.error('Error submitting check-in', err);
        } finally {
            setIsSavingScan(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center font-mono text-xs text-[#7A6F68]">
                <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-[#1C1614] border-t-transparent rounded-full animate-spin" />
                    <span>Loading participant portal...</span>
                </div>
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
                <button
                    type="button"
                    onClick={() => {
                        stopCamera();
                        setView('hub');
                    }}
                    className="focus:outline-none cursor-pointer"
                >
                    <ShynneLogo
                        width={105}
                        height={38}
                        className="h-6 w-auto object-contain"
                        priority
                    />
                </button>
                <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] font-medium">
                        {session.cohortTag || 'Active Participant'}
                    </span>
                    {view !== 'hub' && (
                        <button
                            type="button"
                            onClick={() => {
                                stopCamera();
                                setView('hub');
                            }}
                            className="text-xs font-mono font-bold text-[#7A6F68] hover:text-[#1C1614] px-2 py-0.5 rounded border border-[#E5DDD2] bg-white"
                        >
                            Home
                        </button>
                    )}
                </div>
            </div>

            {/* Main Phone Container */}
            <div className="w-full max-w-[440px] flex flex-col gap-6">

                {/* ============================================================= */}
                {/* VIEW A: PARTICIPANT HOME HUB (HOME BASE)                      */}
                {/* ============================================================= */}
                {view === 'hub' && (
                    <div className="flex flex-col gap-5 animate-fade-in">
                        {/* Welcome Banner */}
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                                {isFirstTime ? 'Participant Welcome' : 'Participant Hub'}
                            </span>
                            <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1C1614] m-0 tracking-tight leading-tight">
                                {isFirstTime ? `Thank you for joining, ${participantAlias}.` : `Welcome back, ${participantAlias}.`}
                            </h1>
                            <p className="text-xs text-[#7A6F68] m-0 leading-relaxed">
                                {isFirstTime
                                    ? 'Welcome to the SHYNNE Skin Health Study. Start your baseline check-in below to record your routine and first scan.'
                                    : 'A little context today. A clearer picture of your skin barrier over time.'}
                            </p>
                        </div>

                        {/* Timing / Status Badges */}
                        <div className="flex items-center gap-2">
                            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-medium">
                                {isFirstTime ? 'Baseline Check-in · Day 1' : `Day ${dynamicDay} check-in`}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#6A5F57] border border-[#E5DDD2]">
                                {isFirstTime ? 'About 3 minutes' : 'Under 1 minute'}
                            </span>
                        </div>

                        {/* PRIMARY ACTION CARD: START CHECK-IN */}
                        <div className="p-5 rounded-3xl bg-[#1C1614] text-[#FAF8F5] flex flex-col gap-3.5 shadow-md">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] font-mono tracking-widest text-[#FAF8F5]/60 uppercase font-bold flex items-center gap-1.5">
                                    <Sparkles className="w-3.5 h-3.5 text-[#E89A7F]" />
                                    <span>{isFirstTime ? 'Baseline Check-in' : `Day ${dynamicDay} Action`}</span>
                                </span>
                                <span className="text-xs font-mono text-[#FAF8F5]/70">
                                    {scans.length} scan{scans.length === 1 ? '' : 's'} on record
                                </span>
                            </div>

                            <div>
                                <h2 className="font-serif text-2xl font-light m-0 text-white">
                                    {isFirstTime ? 'Take your baseline facial scan' : "Record today's skin check-in"}
                                </h2>
                                <p className="text-xs text-[#FAF8F5]/70 mt-1 leading-relaxed">
                                    {isFirstTime
                                        ? 'Share your current skin state and products so our clinical review team can calibrate your baseline observations.'
                                        : 'A quick selfie and skin comfort check to track barrier changes and routine deltas.'}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleStartCheckIn}
                                className="w-full py-3.5 rounded-full bg-[#FAF8F5] text-[#1C1614] font-mono text-xs font-bold hover:bg-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.99]"
                            >
                                <Camera className="w-4 h-4 text-[#E89A7F]" />
                                <span>{isFirstTime ? 'Begin Baseline Check-in →' : `Take Day ${dynamicDay} Scan →`}</span>
                            </button>
                        </div>

                        {/* MY ROUTINE ON FILE CARD */}
                        <div className="p-5 rounded-3xl bg-[#F8F4EE] border border-[#EBE3D8] flex flex-col gap-3 shadow-xs">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <SlidersHorizontal className="w-4 h-4 text-[#9E4D36]" />
                                    <h3 className="font-serif text-base font-normal text-[#1C1614] m-0">
                                        Routine on File
                                    </h3>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setView('routine_manager')}
                                    className="text-xs font-mono font-bold text-[#9E4D36] hover:underline cursor-pointer"
                                >
                                    {selectedProducts.filter((p) => p.selected).length > 0 ? 'Update routine' : '+ Add products'}
                                </button>
                            </div>

                            {selectedProducts.filter((p) => p.selected).length > 0 ? (
                                <div className="flex flex-col gap-2 pt-1">
                                    {selectedProducts
                                        .filter((p) => p.selected)
                                        .map((p) => (
                                            <div
                                                key={p.id}
                                                className="bg-white p-3 rounded-2xl border border-[#EBE3D8] flex items-center justify-between text-xs"
                                            >
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="font-bold text-[#1C1614]">
                                                        {p.brand} {p.name}
                                                    </span>
                                                    <span className="text-[11px] text-[#7A6F68] font-mono">
                                                        {p.actives}
                                                    </span>
                                                </div>
                                                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-[#FAF6F0] text-[#7A6F68] border border-[#E5DDD2] font-semibold">
                                                    {p.cadence}
                                                </span>
                                            </div>
                                        ))}
                                </div>
                            ) : (
                                <div className="py-3 px-4 rounded-2xl bg-white/60 border border-dashed border-[#DFD3C6] text-xs text-[#7A6F68] flex items-center justify-between">
                                    <span>No routine recorded yet.</span>
                                    <button
                                        type="button"
                                        onClick={() => setView('routine_manager')}
                                        className="text-xs font-mono font-bold text-[#1C1614] hover:underline"
                                    >
                                        Add your products →
                                    </button>
                                </div>
                            )}

                            <span className="text-[11px] text-[#7A6F68] leading-tight">
                                Your products are saved automatically. No need to re-enter them unless you start or stop a product.
                            </span>
                        </div>

                        {/* CHECK-IN HISTORY CARD */}
                        <div className="p-5 rounded-3xl bg-[#FAF6F0] border border-[#E5DDD2] flex flex-col gap-3 shadow-xs">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <History className="w-4 h-4 text-[#3D6B42]" />
                                    <h3 className="font-serif text-base font-normal text-[#1C1614] m-0">
                                        Check-in History
                                    </h3>
                                </div>
                                <span className="text-xs font-mono text-[#7A6F68]">
                                    {scans.length} scan{scans.length === 1 ? '' : 's'}
                                </span>
                            </div>

                            {scans.length > 0 ? (
                                <div className="flex flex-col gap-2.5 pt-1">
                                    {scans.map((scan, idx) => (
                                        <button
                                            key={scan._id || idx}
                                            type="button"
                                            onClick={() => {
                                                setInspectedScan(scan);
                                                setInspectedAngle('front');
                                            }}
                                            className="w-full text-left bg-white p-3.5 rounded-2xl border border-[#E5DDD2] hover:border-[#1C1614] flex items-center justify-between gap-3 text-xs shadow-2xs transition-all cursor-pointer group"
                                        >
                                            <div className="flex items-center gap-3">
                                                {scan.imageUrl ? (
                                                    <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#E5DDD2] shrink-0">
                                                        <img
                                                            src={scan.imageUrl}
                                                            alt="Scan"
                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="w-11 h-11 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] flex items-center justify-center shrink-0">
                                                        <Camera className="w-5 h-5 text-[#8A7F77]" />
                                                    </div>
                                                )}
                                                <div className="flex flex-col gap-0.5">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-bold text-[#1C1614] group-hover:text-[#9E4D36] transition-colors">
                                                            Day {scan.dayNumber} Check-in
                                                        </span>
                                                        {scan.images && Object.keys(scan.images).length > 1 && (
                                                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#FAF6F0] text-[#7A6F68] border border-[#E5DDD2]">
                                                                3-angle
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-[11px] text-[#7A6F68] font-mono">
                                                        {new Date(scan.createdAt).toLocaleDateString('en-GB', {
                                                            day: '2-digit',
                                                            month: 'short',
                                                            year: 'numeric',
                                                        })}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold shrink-0 ${
                                                        scan.humanVerified
                                                            ? 'bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA]'
                                                            : 'bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE]'
                                                    }`}
                                                >
                                                    {scan.humanVerified ? 'Verified by Lead' : 'Pending Review'}
                                                </span>
                                                <ChevronRight className="w-4 h-4 text-[#C4B7AA] group-hover:text-[#1C1614] transition-colors" />
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-6 text-center flex flex-col items-center gap-1.5 text-xs text-[#7A6F68]">
                                    <Clock className="w-6 h-6 text-[#A09388] stroke-[1.5]" />
                                    <span>No scans submitted yet.</span>
                                    <span className="text-[11px] text-[#A09388]">
                                        Your submitted selfies and clinician review notes will appear here.
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* STUDY CONTEXT CARD */}
                        <div className="p-4 rounded-3xl bg-[#F8F4EE] border border-[#EBE3D8] flex flex-col gap-2 text-xs">
                            <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                                Study Information
                            </span>
                            <div className="flex items-center justify-between">
                                <span className="text-[#6A5F57]">Cohort:</span>
                                <span className="font-mono font-bold text-[#1C1614]">{session?.cohortTag}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[#6A5F57]">Category:</span>
                                <span className="font-mono font-bold text-[#1C1614] capitalize">{session?.category || 'General'}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-[#6A5F57]">Participant Alias:</span>
                                <span className="font-mono font-bold text-[#1C1614]">{participantAlias}</span>
                            </div>
                            <p className="text-[11px] text-[#8A7F77] m-0 pt-1 leading-relaxed border-t border-[#E8DFD3]">
                                All skin scan observations are encrypted, assigned for clinical evaluation, and de-identified for training calibration.
                            </p>
                        </div>

                        {/* MODAL: PAST SCAN INSPECTION & CLINICIAN FEEDBACK */}
                        {inspectedScan && (
                            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
                                <div className="bg-[#FAF8F5] border border-[#E5DDD2] rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 flex flex-col gap-4 shadow-2xl animate-fade-in text-[#1C1614]">
                                    {/* Modal Header */}
                                    <div className="flex items-center justify-between pb-3 border-b border-[#EBE3D8]">
                                        <div className="flex flex-col">
                                            <div className="flex items-center gap-2">
                                                <span className="font-serif text-xl font-normal">
                                                    Day {inspectedScan.dayNumber} Evaluation
                                                </span>
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${
                                                    inspectedScan.humanVerified
                                                        ? 'bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA]'
                                                        : 'bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE]'
                                                }`}>
                                                    {inspectedScan.humanVerified ? 'Clinically Verified' : 'Pending Lead Review'}
                                                </span>
                                            </div>
                                            <span className="text-[11px] font-mono text-[#7A6F68]">
                                                {new Date(inspectedScan.createdAt).toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setInspectedScan(null)}
                                            className="w-8 h-8 rounded-full bg-white border border-[#E5DDD2] flex items-center justify-center text-[#7A6F68] hover:text-black cursor-pointer"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Angle Switcher & Image Viewport */}
                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-[10px] font-mono uppercase tracking-wider text-[#7A6F68] font-bold">
                                                Facial Capture Perspectives
                                            </span>
                                            <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#E5DDD2]">
                                                {(['front', 'left', 'right'] as const).map((ang) => {
                                                    const hasImg = ang === 'front'
                                                        ? Boolean(inspectedScan.images?.front || inspectedScan.imageUrl)
                                                        : Boolean(inspectedScan.images?.[ang]);
                                                    return (
                                                        <button
                                                            key={ang}
                                                            type="button"
                                                            onClick={() => setInspectedAngle(ang)}
                                                            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono capitalize transition-all cursor-pointer ${
                                                                inspectedAngle === ang
                                                                    ? 'bg-[#1C1614] text-white font-bold'
                                                                    : hasImg
                                                                    ? 'text-[#5A5049] hover:bg-[#F2ECE4]'
                                                                    : 'text-[#B0A59C] opacity-50'
                                                            }`}
                                                        >
                                                            {ang} {hasImg ? '' : '(N/A)'}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#241E1C] border border-[#E5DDD2] relative shadow-inner">
                                            {(() => {
                                                const url = inspectedAngle === 'front'
                                                    ? (inspectedScan.images?.front || inspectedScan.imageUrl)
                                                    : (inspectedScan.images?.[inspectedAngle] || inspectedScan.imageUrl);
                                                if (!url) {
                                                    return (
                                                        <div className="w-full h-full flex flex-col items-center justify-center text-white/70 text-xs gap-1">
                                                            <AlertCircle className="w-5 h-5 text-amber-400" />
                                                            <span>No photo recorded for this angle</span>
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <img
                                                        src={url}
                                                        alt={`Day ${inspectedScan.dayNumber} ${inspectedAngle}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                );
                                            })()}
                                            <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-[10px] font-mono">
                                                {inspectedAngle.toUpperCase()} VIEW · DAY {inspectedScan.dayNumber}
                                            </div>
                                        </div>
                                    </div>

                                    {/* AI Detected Metrics */}
                                    <div className="p-4 rounded-2xl bg-white border border-[#E5DDD2] flex flex-col gap-2.5 shadow-2xs">
                                        <div className="flex items-center gap-1.5">
                                            <Activity className="w-4 h-4 text-[#9E4D36]" />
                                            <span className="text-xs font-mono uppercase tracking-wider font-bold text-[#1C1614]">
                                                Preliminary AI Biomarkers
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                            <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#EBE3D8]">
                                                <span className="text-[10px] font-mono text-[#8A7F77] uppercase">Barrier Health</span>
                                                <div className="font-bold text-[#1C1614] capitalize mt-0.5">
                                                    {inspectedScan.barrierHealthStatus?.replace('_', ' ') || 'Mildly Impaired'}
                                                </div>
                                            </div>
                                            <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#EBE3D8]">
                                                <span className="text-[10px] font-mono text-[#8A7F77] uppercase">Pigmentation Index</span>
                                                <div className="font-bold text-[#1C1614] mt-0.5">
                                                    {inspectedScan.hyperpigmentationIndex ?? 48}/100
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-1 pt-1">
                                            <span className="text-[10px] font-mono text-[#8A7F77] uppercase font-bold">
                                                Matched Active Ingredients
                                            </span>
                                            <div className="flex flex-wrap gap-1">
                                                {(inspectedScan.recommendedIngredients || ['Azelaic Acid 10%', 'Niacinamide 4%', 'Ceramides NP']).map((ing, i) => (
                                                    <span
                                                        key={i}
                                                        className="px-2 py-0.5 rounded-md bg-[#FAF6F0] text-[11px] font-mono text-[#1C1614] border border-[#E5DDD2]"
                                                    >
                                                        {ing}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Clinician Notes & Protocol Adjustments */}
                                    <div className="p-4 rounded-2xl bg-white border border-[#E5DDD2] flex flex-col gap-2 shadow-2xs">
                                        <div className="flex items-center gap-1.5">
                                            <ShieldCheck className="w-4 h-4 text-[#3D6B42]" />
                                            <span className="text-xs font-mono uppercase tracking-wider font-bold text-[#1C1614]">
                                                Clinical Review Status
                                            </span>
                                        </div>

                                        {inspectedScan.humanVerified ? (
                                            <div className="flex flex-col gap-1.5">
                                                <span className="text-xs text-[#2F6B38] font-bold">
                                                    Verified by {inspectedScan.verifiedBy || 'Study Lead'}
                                                </span>
                                                {inspectedScan.annotationOverrides?.reviewer_notes && (
                                                    <p className="text-xs text-[#5A5049] bg-[#F8F4EE] p-3 rounded-xl border border-[#EBE3D8] m-0 leading-relaxed font-sans">
                                                        "{inspectedScan.annotationOverrides.reviewer_notes}"
                                                    </p>
                                                )}
                                            </div>
                                        ) : (
                                            <p className="text-xs text-[#7A6F68] m-0 leading-relaxed">
                                                Your scan is queued for Dr. Rose & Sarah Chen. Once reviewed, clinical observations and any dosage advice will appear here.
                                            </p>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setInspectedScan(null)}
                                        className="w-full py-3 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all cursor-pointer"
                                    >
                                        Close Scan Evaluation
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* ============================================================= */}
                {/* VIEW B: ROUTINE MANAGER MODAL/PAGE                            */}
                {/* ============================================================= */}
                {view === 'routine_manager' && (
                    <div className="flex flex-col gap-5 animate-fade-in">
                        <div className="flex items-center justify-between">
                            <button
                                type="button"
                                onClick={() => setView('hub')}
                                className="text-xs font-mono font-bold text-[#7A6F68] hover:text-[#1C1614] flex items-center gap-1"
                            >
                                ← Back to Hub
                            </button>
                            <span className="text-xs font-mono text-[#8A7F77]">Routine Editor</span>
                        </div>

                        <div>
                            <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                My Skincare Routine
                            </h1>
                            <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                Search for products you use daily. We will track how your skin barrier responds over time.
                            </p>
                        </div>

                        {/* Product Autocomplete Search Bar */}
                        <div className="flex flex-col gap-1.5 relative">
                            <label className="text-xs text-[#1C1614] font-medium">Search products to add</label>
                            <div className="relative">
                                <Search className="w-4 h-4 text-[#8A7F77] absolute left-3.5 top-3.5" />
                                <input
                                    type="text"
                                    value={searchProductQuery}
                                    onChange={(e) => setSearchProductQuery(e.target.value)}
                                    onFocus={() => setIsSearchFocused(true)}
                                    placeholder="Type brand or product (e.g. CeraVe, PanOxyl, Azelaic...)"
                                    className="w-full bg-white border border-[#E2D9CE] rounded-xl pl-10 pr-10 py-3 text-xs font-mono text-[#1C1614] focus:outline-none focus:border-[#1C1614] shadow-2xs"
                                />
                                {searchProductQuery && (
                                    <button
                                        type="button"
                                        onClick={() => setSearchProductQuery('')}
                                        className="absolute right-3.5 top-3 text-[#7A6F68] hover:text-[#1C1614]"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                )}
                            </div>

                            {/* Live Autocomplete Dropdown */}
                            {searchProductQuery.trim().length > 0 && (
                                <div className="absolute top-[68px] inset-x-0 z-30 bg-white rounded-2xl border border-[#E2D9CE] shadow-lg max-h-64 overflow-y-auto flex flex-col p-2">
                                    <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[#8A7F77] font-bold">
                                        Matching Skincare Products
                                    </div>
                                    {matchingProducts.map((prod) => (
                                        <button
                                            key={prod.id}
                                            type="button"
                                            onClick={() => handleSelectProduct(prod)}
                                            className="w-full text-left p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors flex items-center justify-between gap-2 group cursor-pointer"
                                        >
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-[#1C1614] group-hover:text-[#9E4D36]">
                                                    {prod.brand} · {prod.productName}
                                                </span>
                                                <span className="text-[11px] text-[#7A6F68] font-mono">
                                                    {prod.activeIngredients?.map((a) => a.name).join(', ') || 'Skincare formula'}
                                                </span>
                                            </div>
                                            <span className="w-6 h-6 rounded-full bg-[#FAF6F0] border border-[#E5DDD2] flex items-center justify-center text-xs font-bold text-[#1C1614] shrink-0">
                                                +
                                            </span>
                                        </button>
                                    ))}

                                    {/* Option to Add Custom Product */}
                                    <button
                                        type="button"
                                        onClick={handleAddCustomProduct}
                                        className="w-full text-left p-2.5 rounded-xl bg-[#FAF8F5] border border-dashed border-[#DFD3C6] hover:bg-[#F2ECE4] transition-colors flex items-center justify-between text-xs font-mono font-bold text-[#1C1614] cursor-pointer mt-1"
                                    >
                                        <span>+ Add custom: "{searchProductQuery.trim()}"</span>
                                        <span className="text-[10px] text-[#7A6F68]">Custom</span>
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* List of Current Products */}
                        <div className="flex flex-col gap-3">
                            <span className="text-xs font-bold text-[#1C1614] flex items-center justify-between">
                                <span>Active Routine ({selectedProducts.filter((p) => p.selected).length})</span>
                                <span className="text-[11px] font-mono text-[#7A6F68]">Select cadence</span>
                            </span>

                            {selectedProducts.map((p) => (
                                <div
                                    key={p.id}
                                    className="p-4 rounded-3xl bg-white border border-[#E5DDD2] flex flex-col gap-3 shadow-2xs"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedProducts((prev) =>
                                                        prev.map((item) => (item.id === p.id ? { ...item, selected: !item.selected } : item))
                                                    );
                                                }}
                                                className={`w-5 h-5 rounded-md flex items-center justify-center text-xs transition-colors ${
                                                    p.selected ? 'bg-[#1C1614] text-white font-bold' : 'border border-[#CFC3B6]'
                                                }`}
                                            >
                                                {p.selected && '✓'}
                                            </button>
                                            <div className="flex flex-col">
                                                <span className="font-bold text-xs text-[#1C1614]">
                                                    {p.brand} {p.name}
                                                </span>
                                                <span className="text-[11px] text-[#7A6F68] font-mono">
                                                    {p.actives}
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setSelectedProducts((prev) => prev.filter((item) => item.id !== p.id))}
                                            className="text-[#9E4D36] hover:text-black p-1"
                                            title="Remove product"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>

                                    {/* Cadence Pills: AM | PM | Both */}
                                    <div className="flex items-center gap-1.5 pt-1">
                                        {(['AM', 'PM', 'Both'] as const).map((cadence) => (
                                            <button
                                                key={cadence}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedProducts((prev) =>
                                                        prev.map((item) => (item.id === p.id ? { ...item, cadence } : item))
                                                    );
                                                }}
                                                className={`px-3 py-1 rounded-full text-xs font-mono font-medium transition-all cursor-pointer ${
                                                    p.cadence === cadence
                                                        ? 'bg-[#1C1614] text-white shadow-xs'
                                                        : 'bg-[#F2ECE4] text-[#6A5F57] hover:bg-[#EAE2D7]'
                                                }`}
                                            >
                                                {cadence}
                                            </button>
                                        ))}

                                        <div className="ml-auto">
                                            <select
                                                value={p.frequency}
                                                onChange={(e) => {
                                                    const freq = e.target.value;
                                                    setSelectedProducts((prev) =>
                                                        prev.map((item) => (item.id === p.id ? { ...item, frequency: freq } : item))
                                                    );
                                                }}
                                                className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-lg px-2 py-1 text-[11px] font-mono text-[#1C1614]"
                                            >
                                                <option value="Every day">Every day</option>
                                                <option value="2-3x / week">2-3x / week</option>
                                                <option value="As needed">As needed</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {selectedProducts.length === 0 && (
                                <div className="p-6 text-center text-xs text-[#7A6F68] bg-white rounded-3xl border border-dashed border-[#DFD3C6]">
                                    No products selected yet. Search above to add items from the catalog or type a custom product.
                                </div>
                            )}
                        </div>

                        {/* Save Routine Button */}
                        <div className="pt-2">
                            <button
                                type="button"
                                onClick={handleSaveRoutineToDatabase}
                                disabled={isSavingRoutine}
                                className="w-full py-3.5 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                            >
                                {isSavingRoutine ? (
                                    <>
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                        <span>Saving routine...</span>
                                    </>
                                ) : routineSaveSuccess ? (
                                    <>
                                        <Check className="w-4 h-4 text-emerald-400" />
                                        <span>Routine saved!</span>
                                    </>
                                ) : (
                                    <span>Save &amp; Return to Hub</span>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* ============================================================= */}
                {/* VIEW C: ACTIVE CHECK-IN FLOW (STEPS 1 TO 5)                   */}
                {/* ============================================================= */}
                {view === 'checkin' && (
                    <>
                        {/* Step Progress Segmented Bar */}
                        {!isSubmitted && (
                            <div className="w-full flex flex-col gap-1.5 mb-2">
                                <div className="flex items-center justify-between text-[10px] font-mono tracking-widest text-[#7A6F68] uppercase font-bold">
                                    <span>{isFirstTime ? 'Baseline Check-in' : `Day ${dynamicDay} Check-in`}</span>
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

                        {/* --------------------------------------------------------- */}
                        {/* SCREEN 1: STUDY CONSENT & SIGNATURE (FIRST-TIME ONLY)     */}
                        {/* --------------------------------------------------------- */}
                        {step === 1 && !isSubmitted && (
                            <div className="flex flex-col gap-5 animate-fade-in">
                                <div>
                                    <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                        Welcome to SHYNNE, {participantAlias}.
                                    </h1>
                                    <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                        Participant study agreement and facial image calibration consent.
                                    </p>
                                </div>

                                <div className="p-4 rounded-3xl bg-[#F8F4EE] border border-[#EBE3D8] flex flex-col gap-2">
                                    <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                                        Study Details
                                    </span>
                                    <div className="font-serif text-base font-normal text-[#1C1614]">
                                        {session?.cohortTag || 'Cohort-2026-Batch-1'}
                                    </div>
                                    <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                        You are participating as a verified study contributor. Your baseline facial scan and daily routine help calibrate our clinical skin intelligence model.
                                    </p>
                                </div>

                                <div className="flex flex-col gap-2 pt-1">
                                    <h2 className="font-serif text-2xl font-normal text-[#1C1614] m-0">
                                        Your image. Your choice.
                                    </h2>
                                    <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                        Your facial images and reported routine are strictly reviewed by the clinical study team.
                                    </p>
                                    <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                        Images may identify you. Submit only your own image. This check-in calibrates observational models and does not provide an instant medical diagnosis.
                                    </p>
                                </div>

                                <div className="flex flex-col gap-3 pt-2">
                                    <label className="flex items-start gap-3 cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            checked={consentImageCapture}
                                            onChange={(e) => setConsentImageCapture(e.target.checked)}
                                            className="mt-0.5 accent-[#1C1614] rounded w-4 h-4 cursor-pointer"
                                        />
                                        <span className="text-xs text-[#1C1614] leading-snug">
                                            I consent to facial image capture and clinician review for this study.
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
                                            I agree to use of my check-in data for clinical calibration as described.
                                        </span>
                                    </label>
                                </div>

                                <div className="flex flex-col gap-1.5 pt-2">
                                    <label className="text-xs font-mono text-[#7A6F68]">
                                        Signature · Study Alias
                                    </label>
                                    <input
                                        type="text"
                                        value={signatureAlias}
                                        onChange={(e) => setSignatureAlias(e.target.value)}
                                        placeholder="Type your study alias"
                                        className="w-full bg-white border border-[#E2D9CE] rounded-xl px-4 py-3 text-xs font-mono text-[#1C1614] focus:outline-none focus:border-[#1C1614]"
                                    />
                                    <span className="text-[11px] text-[#8A7F77]">
                                        Consent is stored securely and never requested again on future check-ins.
                                    </span>
                                </div>

                                <div className="flex flex-col gap-2 pt-2">
                                    <button
                                        type="button"
                                        disabled={!consentImageCapture || !consentStudyCalibration || !signatureAlias.trim()}
                                        onClick={() => setStep(2)}
                                        className="w-full py-4 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-md cursor-pointer disabled:opacity-40"
                                    >
                                        Agree &amp; Continue to Skin Questions →
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* --------------------------------------------------------- */}
                        {/* SCREEN 2: SKIN TODAY (QUESTIONS PRESERVED EXACTLY)        */}
                        {/* --------------------------------------------------------- */}
                        {step === 2 && !isSubmitted && (
                            <div className="flex flex-col gap-5 animate-fade-in">
                                <div>
                                    <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                        Skin today.
                                    </h1>
                                    <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                        A quick status check so your clinician can interpret your scan in context.
                                    </p>
                                </div>

                                {/* Concerns Checkboxes */}
                                <div className="flex flex-col gap-2">
                                    <label className="text-xs text-[#1C1614] font-medium">Noticeable skin concerns today</label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            'Active acne breakout',
                                            'Dark spots / hyperpigmentation',
                                            'Stinging or redness',
                                            'Excess oil & shine',
                                            'Flaking or tight dryness',
                                            'No particular concern',
                                        ].map((c) => {
                                            const isSelected = concerns.includes(c);
                                            return (
                                                <button
                                                    key={c}
                                                    type="button"
                                                    onClick={() => toggleConcern(c)}
                                                    className={`p-3 rounded-2xl border text-left text-xs font-sans transition-all cursor-pointer ${
                                                        isSelected
                                                            ? 'bg-[#1C1614] text-white border-[#1C1614] font-medium shadow-xs'
                                                            : 'bg-white text-[#1C1614] border-[#E2D9CE] hover:bg-[#F2ECE4]'
                                                    }`}
                                                >
                                                    {c}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Skin Feel Dropdown */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs text-[#1C1614] font-medium">Skin feel right now</label>
                                    <div className="relative">
                                        <select
                                            value={skinFeel}
                                            onChange={(e) => setSkinFeel(e.target.value)}
                                            className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] appearance-none focus:outline-none"
                                        >
                                            <option value="">Select how skin feels ▾</option>
                                            <option value="Comfortable & hydrated">Comfortable &amp; hydrated</option>
                                            <option value="A little dry / tight">A little dry / tight</option>
                                            <option value="Oily or congested">Oily or congested</option>
                                            <option value="Sensitive / stinging">Sensitive / stinging</option>
                                        </select>
                                        <ChevronDown className="w-4 h-4 text-[#7A6F68] absolute right-3.5 top-3.5 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Skin Type Selector */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs text-[#1C1614] font-medium">Skin type baseline</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {['Oily', 'Combination', 'Dry', 'Normal', 'Sensitive'].map((t) => (
                                            <button
                                                key={t}
                                                type="button"
                                                onClick={() => setSkinType(t)}
                                                className={`py-2 px-3 rounded-xl border text-xs font-mono transition-all cursor-pointer ${
                                                    skinType === t
                                                        ? 'bg-[#1C1614] text-white border-[#1C1614] font-bold'
                                                        : 'bg-white text-[#1C1614] border-[#E2D9CE]'
                                                }`}
                                            >
                                                {t}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* City / Environment */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs text-[#1C1614] font-medium">City / Location</label>
                                    <input
                                        type="text"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        placeholder="e.g. Lagos, Abuja, London"
                                        className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] focus:outline-none"
                                    />
                                </div>

                                {/* Climate Context */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs text-[#1C1614] font-medium">Climate you are noticing</label>
                                    <div className="relative">
                                        <select
                                            value={climate}
                                            onChange={(e) => setClimate(e.target.value)}
                                            className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] appearance-none focus:outline-none"
                                        >
                                            <option value="Warm & humid">Warm &amp; humid</option>
                                            <option value="Dry heat">Dry heat</option>
                                            <option value="Cold & windy">Cold &amp; windy</option>
                                            <option value="Temperate / indoor AC">Temperate / indoor AC</option>
                                        </select>
                                        <ChevronDown className="w-4 h-4 text-[#7A6F68] absolute right-3.5 top-3.5 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Extra Notes */}
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs text-[#1C1614] font-medium">Anything else? · Optional</label>
                                    <input
                                        type="text"
                                        value={extraNotes}
                                        onChange={(e) => setExtraNotes(e.target.value)}
                                        placeholder="e.g. Started new moisturizer yesterday"
                                        className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3.5 py-3 text-xs font-mono text-[#1C1614] focus:outline-none"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (session?.legalConsentAccepted) {
                                                setView('hub');
                                            } else {
                                                setStep(1);
                                            }
                                        }}
                                        className="py-3 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] cursor-pointer"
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

                        {/* --------------------------------------------------------- */}
                        {/* SCREEN 3: ROUTINE SELECTION WITH AUTOCOMPLETE             */}
                        {/* --------------------------------------------------------- */}
                        {step === 3 && !isSubmitted && (
                            <div className="flex flex-col gap-5 animate-fade-in">
                                <div>
                                    <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                        What is in your routine?
                                    </h1>
                                    <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                        Tell us what you actually use today. Search products to add them instantly.
                                    </p>
                                </div>

                                {/* Autocomplete Search Input */}
                                <div className="flex flex-col gap-1.5 relative">
                                    <label className="text-xs text-[#1C1614] font-medium">Search product catalog</label>
                                    <div className="relative">
                                        <Search className="w-4 h-4 text-[#8A7F77] absolute left-3.5 top-3.5" />
                                        <input
                                            type="text"
                                            value={searchProductQuery}
                                            onChange={(e) => setSearchProductQuery(e.target.value)}
                                            placeholder="Type product name (e.g. CeraVe, PanOxyl, The Ordinary...)"
                                            className="w-full bg-white border border-[#E2D9CE] rounded-xl pl-10 pr-10 py-3 text-xs font-mono text-[#1C1614] focus:outline-none focus:border-[#1C1614]"
                                        />
                                        {searchProductQuery && (
                                            <button
                                                type="button"
                                                onClick={() => setSearchProductQuery('')}
                                                className="absolute right-3.5 top-3 text-[#7A6F68] hover:text-[#1C1614]"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>

                                    {/* Real-time Autocomplete Dropdown List */}
                                    {searchProductQuery.trim().length > 0 && (
                                        <div className="absolute top-[68px] inset-x-0 z-30 bg-white rounded-2xl border border-[#E2D9CE] shadow-lg max-h-64 overflow-y-auto flex flex-col p-2">
                                            <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[#8A7F77] font-bold">
                                                Suggestions
                                            </div>
                                            {matchingProducts.map((prod) => (
                                                <button
                                                    key={prod.id}
                                                    type="button"
                                                    onClick={() => handleSelectProduct(prod)}
                                                    className="w-full text-left p-2.5 rounded-xl hover:bg-[#FAF8F5] transition-colors flex items-center justify-between gap-2 group cursor-pointer"
                                                >
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-bold text-[#1C1614] group-hover:text-[#9E4D36]">
                                                            {prod.brand} · {prod.productName}
                                                        </span>
                                                        <span className="text-[11px] text-[#7A6F68] font-mono">
                                                            {prod.activeIngredients?.map((a) => a.name).join(', ') || 'Skincare formula'}
                                                        </span>
                                                    </div>
                                                    <span className="w-6 h-6 rounded-full bg-[#FAF6F0] border border-[#E5DDD2] flex items-center justify-center text-xs font-bold text-[#1C1614] shrink-0">
                                                        +
                                                    </span>
                                                </button>
                                            ))}

                                            <button
                                                type="button"
                                                onClick={handleAddCustomProduct}
                                                className="w-full text-left p-2.5 rounded-xl bg-[#FAF8F5] border border-dashed border-[#DFD3C6] hover:bg-[#F2ECE4] transition-colors flex items-center justify-between text-xs font-mono font-bold text-[#1C1614] cursor-pointer mt-1"
                                            >
                                                <span>+ Add custom: "{searchProductQuery.trim()}"</span>
                                                <span className="text-[10px] text-[#7A6F68]">Custom</span>
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Product Cards List */}
                                <div className="flex flex-col gap-3">
                                    {selectedProducts.map((p) => (
                                        <div
                                            key={p.id}
                                            className="p-4 rounded-3xl bg-white border border-[#E5DDD2] flex flex-col gap-2.5 shadow-2xs"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedProducts((prev) =>
                                                                prev.map((item) => (item.id === p.id ? { ...item, selected: !item.selected } : item))
                                                            );
                                                        }}
                                                        className={`w-5 h-5 rounded-md flex items-center justify-center text-xs transition-colors ${
                                                            p.selected ? 'bg-[#1C1614] text-white font-bold' : 'border border-[#CFC3B6]'
                                                        }`}
                                                    >
                                                        {p.selected && '✓'}
                                                    </button>
                                                    <span className="font-bold text-xs text-[#1C1614]">
                                                        {p.brand} {p.name}
                                                    </span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedProducts((prev) => prev.filter((item) => item.id !== p.id))}
                                                    className="text-[#9E4D36] hover:text-black p-1"
                                                >
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <div className="flex items-center gap-1.5 pt-1">
                                                {(['AM', 'PM', 'Both'] as const).map((cadence) => (
                                                    <button
                                                        key={cadence}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedProducts((prev) =>
                                                                prev.map((item) => (item.id === p.id ? { ...item, cadence } : item))
                                                            );
                                                        }}
                                                        className={`px-3 py-1 rounded-full text-xs font-mono font-medium transition-all cursor-pointer ${
                                                            p.cadence === cadence
                                                                ? 'bg-[#1C1614] text-white shadow-xs'
                                                                : 'bg-[#F2ECE4] text-[#6A5F57] hover:bg-[#EAE2D7]'
                                                        }`}
                                                    >
                                                        {cadence}
                                                    </button>
                                                ))}

                                                <div className="ml-auto">
                                                    <select
                                                        value={p.frequency}
                                                        onChange={(e) => {
                                                            const freq = e.target.value;
                                                            setSelectedProducts((prev) =>
                                                                prev.map((item) => (item.id === p.id ? { ...item, frequency: freq } : item))
                                                            );
                                                        }}
                                                        className="bg-[#FAF8F5] border border-[#E2D9CE] rounded-lg px-2 py-1 text-[11px] font-mono text-[#1C1614]"
                                                    >
                                                        <option value="Every day">Every day</option>
                                                        <option value="2-3x / week">2-3x / week</option>
                                                        <option value="As needed">As needed</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>
                                    ))}

                                    {selectedProducts.length === 0 && (
                                        <div className="p-5 text-center text-xs text-[#7A6F68] bg-white rounded-3xl border border-dashed border-[#DFD3C6]">
                                            Type in the search box above to add your current products.
                                        </div>
                                    )}
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setStep(2)}
                                        className="py-3 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] cursor-pointer"
                                    >
                                        ← Back
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setStep(4)}
                                        className="py-3 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-xs cursor-pointer"
                                    >
                                        Continue to Camera →
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* --------------------------------------------------------- */}
                        {/* SCREEN 4: 3-ANGLE FACIAL SCANNER (FRONT, LEFT, RIGHT)     */}
                        {/* --------------------------------------------------------- */}
                        {step === 4 && !isSubmitted && (
                            <div className="flex flex-col gap-4 animate-fade-in">
                                <div>
                                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#9E4D36] uppercase font-bold tracking-wider">
                                        <Sparkles className="w-3.5 h-3.5" />
                                        <span>Multi-Angle Clinical Scan</span>
                                    </div>
                                    <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight mt-0.5">
                                        Find your light.
                                    </h1>
                                    <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                        Capture 3 angles so clinicians can evaluate all zones of your skin.
                                    </p>
                                </div>

                                {/* Angle Selector Bar */}
                                <div className="grid grid-cols-3 gap-1.5 p-1 bg-white rounded-2xl border border-[#E5DDD2] shadow-2xs">
                                    {[
                                        { key: 'front', label: '1. Front View', sub: 'Center' },
                                        { key: 'left', label: '2. Left Profile', sub: '45° Left' },
                                        { key: 'right', label: '3. Right Profile', sub: '45° Right' },
                                    ].map((item) => {
                                        const isDone = Boolean(scanAngles[item.key as 'front' | 'left' | 'right']);
                                        const isActive = currentAngle === item.key;
                                        return (
                                            <button
                                                key={item.key}
                                                type="button"
                                                onClick={() => setCurrentAngle(item.key as any)}
                                                className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                                                    isActive
                                                        ? 'bg-[#1C1614] text-white shadow-xs'
                                                        : isDone
                                                        ? 'bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA]'
                                                        : 'text-[#6A5F57] hover:bg-[#FAF8F5]'
                                                }`}
                                            >
                                                <div className="flex items-center gap-1">
                                                    <span className="text-[11px] font-mono font-bold">{item.label}</span>
                                                    {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                                                </div>
                                                <span className={`text-[9px] font-mono ${isActive ? 'text-white/70' : 'text-[#8A7F77]'}`}>
                                                    {item.sub}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Viewfinder Box */}
                                <div className="relative w-full aspect-[3/4] rounded-3xl overflow-hidden bg-[#241E1C] border border-[#E5DDD2] flex flex-col items-center justify-center shadow-inner">
                                    {scanAngles[currentAngle] ? (
                                        <img
                                            src={scanAngles[currentAngle]}
                                            alt={`${currentAngle} angle selfie`}
                                            className="w-full h-full object-cover object-center"
                                        />
                                    ) : isCameraBlocked ? (
                                        <div className="flex flex-col items-center gap-3 p-6 text-center text-white">
                                            <div className="w-14 h-14 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
                                                <CameraOff className="w-7 h-7" />
                                            </div>
                                            <span className="text-xs font-mono font-bold text-red-200">
                                                Camera Unavailable
                                            </span>
                                            <p className="text-[11px] text-white/70 max-w-xs leading-relaxed">
                                                Camera permissions are blocked or unsupported on this device. Please use the button below to take or select a photo.
                                            </p>
                                        </div>
                                    ) : (
                                        <video
                                            ref={videoRef}
                                            autoPlay
                                            playsInline
                                            muted
                                            className="w-full h-full object-cover"
                                        />
                                    )}

                                    {/* Top Badges */}
                                    <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-black/60 backdrop-blur-md text-white font-bold border border-white/20 capitalize">
                                            {currentAngle} View
                                        </span>
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-black/60 backdrop-blur-md text-white font-bold border border-white/20">
                                            {isFirstTime ? 'Day 1' : `Day ${dynamicDay}`}
                                        </span>
                                    </div>

                                    {/* Dashed Angle Guidance Frame */}
                                    {!scanAngles[currentAngle] && !isCameraBlocked && (
                                        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                                            {currentAngle === 'front' && (
                                                <div className="w-56 h-80 border-2 border-dashed border-white/90 rounded-[50%] shadow-lg" />
                                            )}
                                            {currentAngle === 'left' && (
                                                <div className="w-56 h-80 border-2 border-dashed border-white/90 rounded-[48%] -rotate-6 shadow-lg relative flex items-center justify-center">
                                                    <span className="text-[11px] font-mono font-bold text-white bg-black/50 px-2 py-0.5 rounded-full">
                                                        ← Turn 45° left
                                                    </span>
                                                </div>
                                            )}
                                            {currentAngle === 'right' && (
                                                <div className="w-56 h-80 border-2 border-dashed border-white/90 rounded-[48%] rotate-6 shadow-lg relative flex items-center justify-center">
                                                    <span className="text-[11px] font-mono font-bold text-white bg-black/50 px-2 py-0.5 rounded-full">
                                                        Turn 45° right →
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Bottom Floating Instruction */}
                                    <div className="absolute bottom-4 inset-x-6 flex justify-center z-10">
                                        <div className="w-full py-2 px-3 rounded-2xl bg-white/95 text-center text-xs font-bold text-[#1C1614] shadow-md border border-black/10">
                                            {scanAngles[currentAngle]
                                                ? `${currentAngle.toUpperCase()} photo captured!`
                                                : currentAngle === 'front'
                                                ? 'Look straight ahead · Keep face centered.'
                                                : currentAngle === 'left'
                                                ? 'Turn head 45° left · Left cheek & jawline.'
                                                : 'Turn head 45° right · Right cheek & jawline.'}
                                        </div>
                                    </div>
                                </div>

                                <canvas ref={canvasRef} className="hidden" />

                                {cameraError && (
                                    <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                                        <span>{cameraError}</span>
                                    </div>
                                )}

                                {/* Capture Buttons */}
                                <div className="flex flex-col items-center justify-center gap-2 pt-1">
                                    {!scanAngles[currentAngle] && !isCameraBlocked ? (
                                        <>
                                            <button
                                                type="button"
                                                onClick={capturePhoto}
                                                className="w-16 h-16 rounded-full border-4 border-[#1C1614] bg-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
                                                title={`Capture ${currentAngle} View`}
                                            >
                                                <span className="w-10 h-10 rounded-full bg-[#1C1614] block" />
                                            </button>
                                            <span className="text-xs font-mono font-bold text-[#1C1614] capitalize">
                                                Tap to Snap {currentAngle} View
                                            </span>
                                        </>
                                    ) : scanAngles[currentAngle] ? (
                                        <div className="flex items-center gap-2 w-full">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const copy = { ...scanAngles };
                                                    delete copy[currentAngle];
                                                    setScanAngles(copy);
                                                    startCamera();
                                                }}
                                                className="flex-1 py-3 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] cursor-pointer"
                                            >
                                                Retake this angle
                                            </button>
                                            {currentAngle !== 'right' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setCurrentAngle(currentAngle === 'front' ? 'left' : 'right')}
                                                    className="flex-1 py-3 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black cursor-pointer"
                                                >
                                                    Next Angle →
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() => setStep(5)}
                                                    className="flex-1 py-3 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black cursor-pointer"
                                                >
                                                    Review All Angles →
                                                </button>
                                            )}
                                        </div>
                                    ) : null}

                                    {/* Upload Option for Active Angle */}
                                    <div className="w-full pt-1">
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="w-full py-2.5 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                                        >
                                            <UploadCloud className="w-4 h-4 text-[#9E4D36]" />
                                            <span className="capitalize">Upload {currentAngle} Photo from Gallery</span>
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

                                {/* Review and Continue Button if at least 1 angle captured */}
                                {Object.keys(scanAngles).length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            stopCamera();
                                            setStep(5);
                                        }}
                                        className="w-full py-3.5 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer mt-1"
                                    >
                                        <span>Continue to Review ({Object.keys(scanAngles).length}/3 angles captured) →</span>
                                    </button>
                                )}

                                <div className="pt-1">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            stopCamera();
                                            setStep(3);
                                        }}
                                        className="py-2.5 px-4 rounded-full bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] cursor-pointer"
                                    >
                                        ← Back to routine
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* --------------------------------------------------------- */}
                        {/* SCREEN 5: REVIEW & SUBMIT 3-ANGLE SCAN & ROUTINE          */}
                        {/* --------------------------------------------------------- */}
                        {step === 5 && !isSubmitted && (
                            <div className="flex flex-col gap-4 animate-fade-in">
                                <div>
                                    <h1 className="font-serif text-3xl font-normal text-[#1C1614] m-0 tracking-tight">
                                        Ready when you are.
                                    </h1>
                                    <p className="text-xs text-[#7A6F68] mt-1 m-0">
                                        Check your 3-angle scan and details before sharing with your clinician.
                                    </p>
                                </div>

                                {/* 3-Angle Thumbnail Preview Selector */}
                                <div className="grid grid-cols-3 gap-2">
                                    {(['front', 'left', 'right'] as const).map((ang) => {
                                        const imgUrl = scanAngles[ang];
                                        const isSelected = currentAngle === ang;
                                        return (
                                            <button
                                                key={ang}
                                                type="button"
                                                onClick={() => setCurrentAngle(ang)}
                                                className={`p-1.5 rounded-2xl border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-[#1C1614] border-[#1C1614] text-white shadow-xs'
                                                        : 'bg-white border-[#E5DDD2] text-[#1C1614] hover:bg-[#FAF8F5]'
                                                }`}
                                            >
                                                <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#FAF8F5] border border-black/5">
                                                    {imgUrl ? (
                                                        <img
                                                            src={imgUrl}
                                                            alt={ang}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-[10px] text-[#A09388] font-mono">
                                                            Optional
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="flex items-center justify-between px-1">
                                                    <span className="text-[10px] font-mono font-bold capitalize">{ang}</span>
                                                    {imgUrl && <Check className="w-3 h-3 stroke-[3]" />}
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Active Selected Angle Large Viewport */}
                                <div className="w-full aspect-[4/3] rounded-3xl overflow-hidden bg-[#EAE2D8] border border-[#E5DDD2] shadow-xs relative">
                                    {scanAngles[currentAngle] ? (
                                        <img
                                            src={scanAngles[currentAngle]}
                                            alt={`${currentAngle} view`}
                                            className="w-full h-full object-cover object-center"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-xs text-[#7A6F68] gap-2 p-6 text-center">
                                            <AlertCircle className="w-6 h-6 text-amber-500" />
                                            <span className="capitalize">No photo taken for {currentAngle} profile yet.</span>
                                            <button
                                                type="button"
                                                onClick={() => setStep(4)}
                                                className="px-3.5 py-1.5 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold"
                                            >
                                                Capture {currentAngle} view now
                                            </button>
                                        </div>
                                    )}
                                    <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-mono capitalize">
                                        {currentAngle} Angle View
                                    </div>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#6A5F57] border border-[#E5DDD2]">
                                        {isFirstTime ? 'Baseline · Day 1' : `Day ${dynamicDay} · ${Object.keys(scanAngles).length}/3 Angles Captured`}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setStep(4)}
                                        className="px-3 py-1 rounded-full text-xs font-mono bg-white border border-[#E2D9CE] text-[#1C1614] font-bold hover:bg-[#F2ECE4] cursor-pointer"
                                    >
                                        Retake {currentAngle} angle
                                    </button>
                                </div>

                                {/* Dynamic Summary Card */}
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
                                            {participantAlias} · {session?.cohortTag}
                                        </span>
                                        <span className="text-[#6A5F57]">
                                            Skin: {skinType || 'Not specified'} · {skinFeel || 'Normal'}
                                        </span>
                                        <span className="text-[#6A5F57]">
                                            {city || 'General'} · {climate}
                                        </span>
                                        {concerns.length > 0 && (
                                            <span className="text-[#6A5F57]">
                                                Target concerns: {concerns.join(', ')}
                                            </span>
                                        )}
                                    </div>

                                    <div className="border-t border-[#E8DFD3] pt-2 flex flex-col gap-1">
                                        <span className="text-xs font-bold text-[#1C1614]">Reported Routine</span>
                                        {selectedProducts.filter((p) => p.selected).length > 0 ? (
                                            selectedProducts
                                                .filter((p) => p.selected)
                                                .map((p) => (
                                                    <div key={p.id} className="text-xs text-[#6A5F57]">
                                                        {p.brand} {p.name} · {p.cadence} · {p.frequency}
                                                    </div>
                                                ))
                                        ) : (
                                            <span className="text-xs text-[#7A6F68]">No active products reported</span>
                                        )}
                                    </div>

                                    <div className="border-t border-[#E8DFD3] pt-2 flex flex-col gap-1 text-xs">
                                        <span className="font-bold text-[#3D6B42] flex items-center gap-1">
                                            <Check className="w-3.5 h-3.5" />
                                            <span>Consent on record for study calibration</span>
                                        </span>
                                        <span className="text-[11px] text-[#8A7F77] font-mono">
                                            Participant: {participantAlias} · {session?.cohortTag}
                                        </span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleSubmitCheckIn}
                                    disabled={isSavingScan || Object.keys(scanAngles).length === 0}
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
                            </div>
                        )}

                        {/* --------------------------------------------------------- */}
                        {/* SCREEN 6: IMMEDIATE PARTICIPANT RESULTS & RECEIPT         */}
                        {/* --------------------------------------------------------- */}
                        {isSubmitted && (
                            <div className="flex flex-col gap-5 animate-fade-in">
                                <div>
                                    <div className="flex items-center gap-1.5 text-[10px] font-mono text-[#3D6B42] uppercase font-bold tracking-wider">
                                        <CheckCircle className="w-3.5 h-3.5" />
                                        <span>Scan Received &amp; Processed</span>
                                    </div>
                                    <h1 className="font-serif text-[32px] font-normal text-[#1C1614] m-0 tracking-tight leading-tight mt-0.5">
                                        Your scan is in.
                                    </h1>
                                    <p className="text-xs text-[#7A6F68] mt-1.5 m-0 leading-relaxed">
                                        Preliminary AI skin observations generated · Transferred to your clinical review queue.
                                    </p>
                                </div>

                                {/* PRELIMINARY AI OBSERVATIONS CARD */}
                                <div className="w-full rounded-3xl bg-white border border-[#E8DFD3] p-6 flex flex-col gap-4 shadow-xs">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Activity className="w-4 h-4 text-[#9E4D36]" />
                                            <h2 className="font-serif text-lg font-normal text-[#1C1614] m-0">
                                                Preliminary AI Skin Biomarkers
                                            </h2>
                                        </div>
                                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF6F0] text-[#7A6F68] border border-[#E5DDD2] font-semibold">
                                            Vision Calibration
                                        </span>
                                    </div>

                                    {/* 3 Metric Tiles */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EBE3D8] flex flex-col gap-1">
                                            <span className="text-[10px] font-mono text-[#8A7F77] uppercase font-bold">
                                                Barrier Resilience
                                            </span>
                                            <span className="text-base font-bold font-serif text-[#1C1614]">
                                                {submittedScanResult?.barrierHealthStatus === 'intact' ? 'Balanced & Resilient' : 'Mildly Impaired'}
                                            </span>
                                            <span className="text-[10px] text-[#7A6F68] font-mono">
                                                Mid-face hydration &amp; barrier status
                                            </span>
                                        </div>

                                        <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EBE3D8] flex flex-col gap-1">
                                            <span className="text-[10px] font-mono text-[#8A7F77] uppercase font-bold">
                                                Hyperpigmentation Index
                                            </span>
                                            <span className="text-base font-bold font-serif text-[#1C1614]">
                                                {submittedScanResult?.hyperpigmentationIndex ?? 48}/100
                                            </span>
                                            <span className="text-[10px] text-[#7A6F68] font-mono">
                                                Post-inflammatory tone tracking
                                            </span>
                                        </div>
                                    </div>

                                    {/* Recommended Actives List */}
                                    <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EBE3D8] flex flex-col gap-2">
                                        <span className="text-[10px] font-mono text-[#8A7F77] uppercase font-bold">
                                            Targeted Active Ingredients
                                        </span>
                                        <div className="flex flex-wrap gap-1.5">
                                            {(submittedScanResult?.recommendedIngredients || ['Azelaic Acid 10%', 'Niacinamide 4%', 'Ceramides NP']).map((ing, i) => (
                                                <span
                                                    key={i}
                                                    className="px-2.5 py-1 rounded-xl bg-white text-xs font-mono text-[#1C1614] border border-[#E2D9CE] font-semibold"
                                                >
                                                    {ing}
                                                </span>
                                            ))}
                                        </div>
                                        <span className="text-[11px] text-[#7A6F68] leading-tight">
                                            Ingredients identified to support your reported skin concerns. Clinicians will review compatibility with your current routine.
                                        </span>
                                    </div>

                                    {/* Multi-Angle Scan Recap Thumbnails */}
                                    <div className="flex flex-col gap-1.5 pt-1 border-t border-[#EFE8DE]">
                                        <span className="text-[10px] font-mono text-[#8A7F77] uppercase font-bold">
                                            Submitted 3-Angle Perspective
                                        </span>
                                        <div className="grid grid-cols-3 gap-2">
                                            {(['front', 'left', 'right'] as const).map((ang) => (
                                                <div key={ang} className="flex flex-col gap-1">
                                                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#E5DDD2]">
                                                        {scanAngles[ang] ? (
                                                            <img
                                                                src={scanAngles[ang]}
                                                                alt={ang}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-[10px] text-[#7A6F68] font-mono">
                                                                —
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className="text-[9px] font-mono text-center text-[#7A6F68] capitalize">
                                                        {ang} view
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* CLINICIAN WORKFLOW STATUS CARD */}
                                <div className="w-full rounded-3xl bg-[#FAF6F0] border border-[#E8DFD3] p-6 flex flex-col gap-3 shadow-xs">
                                    <div className="flex items-center justify-between">
                                        <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-semibold">
                                            Pending Clinical Review
                                        </span>
                                        <span className="text-[11px] font-mono text-[#7A6F68]">
                                            Estimated 24–48 hrs
                                        </span>
                                    </div>

                                    <h2 className="font-serif text-[22px] font-normal text-[#1C1614] m-0 leading-snug">
                                        A clinical expert reviews what comes next.
                                    </h2>

                                    <p className="text-xs text-[#6A5F57] m-0 leading-relaxed">
                                        Your facial scans and product routine have been submitted for evaluation by Dr. Rose & Sarah Chen. Verified clinical observations, progress metrics, and routine adjustments will be published directly to your Skin Hub.
                                    </p>

                                    <div className="border-t border-[#EFE8DE] my-1" />

                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                                            Check-In Receipt
                                        </span>
                                        <div className="text-xs text-[#1C1614] font-sans mt-0.5 space-y-0.5">
                                            <div>Participant: {participantAlias}</div>
                                            <div>Day {dynamicDay} · {receiptTimestamp}</div>
                                            <div>Cohort: {session?.cohortTag}</div>
                                            <div>Angles captured: {Object.keys(scanAngles).length} of 3</div>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsSubmitted(false);
                                        setScanAngles({});
                                        setCapturedImage(null);
                                        setView('hub');
                                    }}
                                    className="w-full py-4 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <span>Return to Participant Home Hub →</span>
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}

export default function TraineeSessionPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center font-mono text-xs text-[#7A6F68]">
                    Loading check-in session...
                </div>
            }
        >
            <TraineeCheckInContent />
        </Suspense>
    );
}
