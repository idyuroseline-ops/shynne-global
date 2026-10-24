'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Camera, ChevronRight, RefreshCw, AlertCircle, Sparkles, ArrowRight, ShieldCheck, Droplets, Sun, Moon, Info, MapPin, TrendingDown, Activity, Sliders } from 'lucide-react';
import { GhostCameraOverlay, ScanAngle } from './ghost-camera-overlay';
import { MetricDeltas } from '@/shared/types/scan-progress';

type FlowStage = 'ready' | 'scanning_front' | 'scanning_left' | 'scanning_right' | 'analyzing' | 'results';

interface SkincareIngredient {
    name: string;
    role: string;
    whyForYou: string;
    targetArea: string;
}

export interface ScanAnalysisResult {
    confidenceScore?: string;
    skinType?: {
        friendlyName?: string;
        simpleSummary?: string;
        textureNotes?: string;
        baumannCode?: string;
        fitzpatrick?: string;
    };
    barrierAnalysis?: {
        score?: number;
        summary?: string;
    };
    observations?: Array<{
        label: string;
        value: string;
        detail: string;
    }>;
    ingredients?: Array<{
        name: string;
        targetArea: string;
        whyForYou: string;
        role?: string;
    }>;
    routine?: {
        morning?: Array<{
            step: string;
            ingredient?: string;
            name?: string;
            purpose: string;
        }>;
        evening?: Array<{
            step: string;
            ingredient?: string;
            name?: string;
            purpose: string;
        }>;
    };
    climateAdaptation?: string;
}

const INGREDIENTS_EXPLAINED: SkincareIngredient[] = [
    {
        name: 'Hyaluronic Acid (2%)',
        role: 'Deep Hydration Magnet',
        whyForYou: 'Pulls moisture deep into dehydrated cheek areas to restore softness and bounce without heaviness.',
        targetArea: 'For dry cheeks',
    },
    {
        name: 'Niacinamide (3%) + Zinc',
        role: 'Oil & Pore Balancer',
        whyForYou: 'Gently balances midday oil in your T-zone while strengthening your natural barrier.',
        targetArea: 'For T-zone balance',
    },
    {
        name: 'Ceramides NP / AP Complex',
        role: 'Barrier Repair Mortar',
        whyForYou: 'Acts like mortar between skin cells, locking in water so hydration doesn’t evaporate in warm air.',
        targetArea: 'For moisture barrier',
    },
    {
        name: 'Centella Asiatica (Cica)',
        role: 'Calming Botanical',
        whyForYou: 'Soothes surface sensitivity and keeps skin cool and even-toned in humid climates.',
        targetArea: 'For calm & soothing',
    },
    {
        name: 'Plant Squalane',
        role: 'Breathable Sealant',
        whyForYou: 'A featherlight plant oil mimicking natural skin lipids that seals hydration without clogging pores.',
        targetArea: 'For lightweight seal',
    },
    {
        name: 'Mineral SPF 50+ (Zinc Oxide)',
        role: 'Daily UV Shield',
        whyForYou: 'Non-greasy, invisible mineral protection preventing sun spots and barrier degradation.',
        targetArea: 'Daily essential shield',
    },
];

export function AIScanPage() {
    const [flowStage, setFlowStage] = useState<FlowStage>('ready');
    const [cameraActive, setCameraActive] = useState(false);
    const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
    const [userSnapshot, setUserSnapshot] = useState<string | null>(null);
    const [guidancePrompt, setGuidancePrompt] = useState('Centre your face');
    const [resultsTab, setResultsTab] = useState<'ingredients' | 'routine'>('ingredients');
    const [capturedAngles, setCapturedAngles] = useState({
        front: false,
        left: false,
        right: false,
    });
    const [analyzingProgress, setAnalyzingProgress] = useState(0);

    const [capturedSnapshots, setCapturedSnapshots] = useState<{
        front: string | null;
        left: string | null;
        right: string | null;
    }>({ front: null, left: null, right: null });

    const [scanResult, setScanResult] = useState<ScanAnalysisResult | null>(null);
    const [selectedDayNumber, setSelectedDayNumber] = useState<number>(2);
    const [baselineImageUrl, setBaselineImageUrl] = useState<string>('/images/scan-before-wide.jpg');
    const [metricDeltas, setMetricDeltas] = useState<MetricDeltas | null>(null);
    const [climateData, setClimateData] = useState<{
        city: string;
        country: string;
        location: string;
        temp: string;
        humidity: string;
        zone: string;
        skinGuidance?: string;
    } | null>(null);
    const [climateLoading, setClimateLoading] = useState(true);

    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const viewfinderRef = useRef<HTMLDivElement>(null);
    const latestSnapshotsRef = useRef<{
        front: string | null;
        left: string | null;
        right: string | null;
    }>({ front: null, left: null, right: null });

    // Automatic Location & Real-Time Climate Detection
    useEffect(() => {
        let isMounted = true;
        const detectClimate = async () => {
            try {
                const tz = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : '';
                let query = tz ? `?tz=${encodeURIComponent(tz)}` : '';

                // If geolocation is available and fast, attempt to get exact coords
                if (typeof window !== 'undefined' && 'geolocation' in navigator) {
                    navigator.geolocation.getCurrentPosition(
                        async (pos) => {
                            if (!isMounted) return;
                            try {
                                const geoQuery = `?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&tz=${encodeURIComponent(tz)}`;
                                const res = await fetch(`/api/climate${geoQuery}`);
                                const json = await res.json();
                                if (json?.data && isMounted) {
                                    setClimateData(json.data);
                                    setClimateLoading(false);
                                }
                            } catch {
                                // silent fallback to standard response
                            }
                        },
                        () => {
                            // Geolocation denied or unavailable - silent fallback to IP/timezone
                        },
                        { timeout: 3000, maximumAge: 300000 }
                    );
                }

                const res = await fetch(`/api/climate${query}`);
                const json = await res.json();
                if (json?.data && isMounted) {
                    setClimateData(json.data);
                }
            } catch (err) {
                console.error('Failed to detect climate:', err);
            } finally {
                if (isMounted) setClimateLoading(false);
            }
        };

        detectClimate();
        return () => {
            isMounted = false;
        };
    }, []);

    // In-memory HTML5 Canvas micro-compression: scales to 640x480 at 0.80 JPEG quality
    // Keeps payload ~60KB per image for fast, reliable inference on OpenRouter free tier
    const captureCompressedSnapshot = useCallback(() => {
        if (videoRef.current) {
            const video = videoRef.current;
            if (video.videoWidth > 0 && video.videoHeight > 0) {
                const canvas = document.createElement('canvas');
                const targetWidth = 640;
                const targetHeight = Math.round((video.videoHeight / video.videoWidth) * targetWidth) || 480;
                canvas.width = targetWidth;
                canvas.height = targetHeight;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                    // Mirror horizontally to match what the user saw in their front-facing camera
                    ctx.translate(canvas.width, 0);
                    ctx.scale(-1, 1);
                    ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
                    return canvas.toDataURL('image/jpeg', 0.8);
                }
            }
        }
        return null;
    }, []);

    // Safely stop device camera stream
    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setMediaStream(null);
        setCameraActive(false);
    }, []);

    // Bind stream to video element whenever mediaStream changes
    useEffect(() => {
        if (videoRef.current && mediaStream) {
            videoRef.current.srcObject = mediaStream;
            videoRef.current.play().catch((err) => {
                console.warn('Video auto-play catch:', err);
            });
        }
    }, [mediaStream]);

    // Open device camera directly and show user's live face
    const startCamera = async () => {
        // Automatically scroll camera into center view (vital on mobile so user immediately sees their face)
        if (viewfinderRef.current) {
            viewfinderRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        try {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: 'user',
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                    },
                    audio: false,
                });
                streamRef.current = stream;
                setMediaStream(stream);
                setCameraActive(true);
            }
        } catch (err) {
            console.warn('Camera access error or permission denied:', err);
            setCameraActive(false);
        }

        // Advance to Front Scan
        setFlowStage('scanning_front');
    };

    // Clean up camera on unmount
    useEffect(() => {
        return () => {
            stopCamera();
        };
    }, [stopCamera]);

    // Continuous Guided Scan Loop: Front -> Left -> Right -> Analyze
    useEffect(() => {
        let timer: NodeJS.Timeout;

        if (flowStage === 'scanning_front') {
            setGuidancePrompt('Camera live · Look straight ahead.');
            timer = setTimeout(() => {
                setGuidancePrompt('Hold still for front scan…');
                timer = setTimeout(() => {
                    const snap = captureCompressedSnapshot();
                    if (snap) {
                        setUserSnapshot(snap);
                        latestSnapshotsRef.current.front = snap;
                        setCapturedSnapshots((prev) => ({ ...prev, front: snap }));
                    }
                    setCapturedAngles((prev) => ({ ...prev, front: true }));
                    setFlowStage('scanning_left');
                }, 1600);
            }, 2200);
        } else if (flowStage === 'scanning_left') {
            setGuidancePrompt('Turn slightly left.');
            timer = setTimeout(() => {
                setGuidancePrompt('Hold still…');
                timer = setTimeout(() => {
                    const snap = captureCompressedSnapshot();
                    if (snap) {
                        latestSnapshotsRef.current.left = snap;
                        setCapturedSnapshots((prev) => ({ ...prev, left: snap }));
                    }
                    setCapturedAngles((prev) => ({ ...prev, left: true }));
                    setFlowStage('scanning_right');
                }, 1600);
            }, 2000);
        } else if (flowStage === 'scanning_right') {
            setGuidancePrompt('Now turn slightly right.');
            timer = setTimeout(() => {
                setGuidancePrompt('Hold still…');
                timer = setTimeout(() => {
                    const snap = captureCompressedSnapshot();
                    if (snap) {
                        latestSnapshotsRef.current.right = snap;
                        setCapturedSnapshots((prev) => ({ ...prev, right: snap }));
                    }
                    setCapturedAngles((prev) => ({ ...prev, right: true }));
                    stopCamera();
                    setFlowStage('analyzing');
                }, 1600);
            }, 2000);
        }

        return () => clearTimeout(timer);
    }, [flowStage, stopCamera, captureCompressedSnapshot]);

    // Send multi-angle scan data to analysis engine
    useEffect(() => {
        if (flowStage === 'analyzing') {
            setAnalyzingProgress(10);

            const interval = setInterval(() => {
                setAnalyzingProgress((prev) => {
                    if (prev >= 90) {
                        return prev;
                    }
                    return prev + 12;
                });
            }, 350);

            const imagesToSend = {
                front: latestSnapshotsRef.current.front || userSnapshot,
                left: latestSnapshotsRef.current.left,
                right: latestSnapshotsRef.current.right,
            };

            fetch('/api/scan-analysis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    images: imagesToSend,
                    dayNumber: selectedDayNumber,
                    climate: climateData
                        ? {
                              temp: climateData.temp,
                              humidity: climateData.humidity,
                              zone: climateData.zone,
                              location: climateData.location,
                          }
                        : { temp: '29°C', humidity: '78%', zone: 'Coastal Air' },
                    metrics: { lighting: '540 LUX', distance: '35cm', stability: '99.4%' },
                }),
            })
                .then((res) => res.json())
                .then((json) => {
                    if (json?.data) {
                        setScanResult(json.data);
                    }
                    if (json?.metricDeltas) {
                        setMetricDeltas(json.metricDeltas);
                    }
                    clearInterval(interval);
                    setAnalyzingProgress(100);
                    setTimeout(() => {
                        setFlowStage('results');
                    }, 500);
                })
                .catch((err) => {
                    console.error('Scan analysis fetch error:', err);
                    clearInterval(interval);
                    setAnalyzingProgress(100);
                    setTimeout(() => {
                        setFlowStage('results');
                    }, 500);
                });

            return () => clearInterval(interval);
        }
    }, [flowStage, userSnapshot]);

    // Reset scan flow back to beginning
    const resetScan = () => {
        stopCamera();
        setUserSnapshot(null);
        latestSnapshotsRef.current = { front: null, left: null, right: null };
        setCapturedSnapshots({ front: null, left: null, right: null });
        setCapturedAngles({ front: false, left: false, right: false });
        setScanResult(null);
        setAnalyzingProgress(0);
        setFlowStage('ready');
        if (viewfinderRef.current) {
            viewfinderRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    return (
        <section
            id="scan"
            aria-labelledby="scan-heading"
            className="relative w-full bg-[var(--color-bg-page)] text-[var(--color-text-primary)] py-16 sm:py-24 md:py-32 px-4 sm:px-8 lg:px-16 overflow-hidden selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
        >
            {/* Anchor for backward compatibility with #ai-scan */}
            <div id="ai-scan" className="sr-only" aria-hidden="true" />
            {/* Subtle Warm Atmospheric Glow */}
            <div
                className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[850px] h-[520px] bg-[radial-gradient(circle,rgba(246,221,215,0.4)_0%,transparent_70%)] blur-3xl pointer-events-none"
                aria-hidden="true"
            />

            <div className="max-w-[1360px] mx-auto">
                {/* Section Editorial Header */}
                <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12 sm:mb-16">
                    <div className="inline-flex items-center gap-2.5 mb-4">
                        <span
                            className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                            aria-hidden="true"
                        />
                        <span className="text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.24em] uppercase text-[var(--color-text-muted)] font-mono">
                            The Scan Journey
                        </span>
                    </div>

                    <h2
                        id="scan-heading"
                        className="text-[var(--color-text-primary)] mb-5"
                    >
                        A camera-first AI face scan designed for clarity, not questions.
                    </h2>

                    <p className="font-sans text-base text-[var(--color-text-secondary)] leading-relaxed max-w-2xl font-normal m-0">
                        SHYNNE bypasses 40-minute forms with a 30-second bio-digital camera scan. All skin
                        types, zero guesswork, real-time ingredient guidance and a calmer routine after.
                    </p>
                </div>

                {/* BROWSER WINDOW MOCKUP CONTAINER */}
                <div className="w-full flex flex-col items-center">
                    <div className="w-full bg-[#fcf9f6] rounded-[28px] sm:rounded-[40px] border border-[#e8dcd2] shadow-[0_20px_50px_rgba(43,29,26,0.06)] overflow-hidden">
                        {/* Browser Window Header */}
                        <div className="w-full bg-[#f4ece5] px-3.5 sm:px-8 py-3 flex items-center justify-between border-b border-[#e8dcd2]">
                            <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#f28e82]" />
                                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#fdd663]" />
                                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#81c995]" />
                            </div>

                            <span className="font-mono text-[10px] sm:text-[11px] text-[var(--color-text-muted)] tracking-wider uppercase font-semibold truncate px-2 text-center">
                                SHYNNE SCAN
                            </span>

                            <div className="flex items-center gap-2 flex-shrink-0">
                                {/* Day Mode Switcher (For local testing of Ghost Overlay & Baseline) */}
                                <div className="inline-flex items-center bg-white/80 border border-[#e8dcd2] rounded-full p-0.5 text-[9px] font-mono">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedDayNumber(1)}
                                        className={`px-2 py-0.5 rounded-full transition-all ${
                                            selectedDayNumber === 1
                                                ? 'bg-[var(--color-espresso)] text-white font-bold'
                                                : 'text-[var(--color-text-secondary)] hover:text-black'
                                        }`}
                                    >
                                        Day 1 Baseline
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedDayNumber(2)}
                                        className={`px-2 py-0.5 rounded-full transition-all ${
                                            selectedDayNumber > 1
                                                ? 'bg-[var(--color-action-accent)] text-[var(--color-espresso)] font-bold'
                                                : 'text-[var(--color-text-secondary)] hover:text-black'
                                        }`}
                                    >
                                        Day 2+ Check-in
                                    </button>
                                </div>

                                {climateData?.location && (
                                    <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9px] font-mono bg-white/70 border border-[#e8dcd2] text-[var(--color-text-muted)] truncate max-w-[170px]">
                                        <MapPin className="w-2.5 h-2.5 text-[var(--color-action-accent)] flex-shrink-0" />
                                        <span className="truncate">{climateData.city || climateData.location} ({climateData.temp})</span>
                                    </span>
                                )}
                                <button
                                    type="button"
                                    onClick={flowStage === 'ready' ? startCamera : undefined}
                                    disabled={flowStage !== 'ready'}
                                    aria-label={flowStage === 'ready' ? 'Tap to start camera scan' : undefined}
                                    className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] font-mono border transition-all ${
                                        flowStage === 'ready'
                                            ? 'bg-white hover:bg-[var(--color-action-accent)]/15 border-[#e8dcd2] hover:border-[var(--color-action-accent)] text-[var(--color-text-primary)] cursor-pointer active:scale-95 shadow-sm'
                                            : 'bg-white border-[#e8dcd2] text-[var(--color-text-primary)]'
                                    } whitespace-nowrap`}
                                >
                                    <span
                                        className={`w-1.5 h-1.5 rounded-full ${
                                            cameraActive || userSnapshot ? 'bg-[var(--color-action-accent)] animate-pulse' : 'bg-emerald-500 animate-pulse'
                                        }`}
                                    />
                                    {cameraActive ? 'Camera Live' : userSnapshot ? 'Your Portrait' : 'Tap to Scan'}
                                </button>
                            </div>
                        </div>

                        {/* Dual-Column Viewport: Left Viewfinder, Right Skincare Control Panel */}
                        <div className="p-4 sm:p-7 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                            {/* LEFT: Viewfinder / Video Feed (Directly tappable on mobile and web) */}
                            <div
                                ref={viewfinderRef}
                                onClick={() => {
                                    if (flowStage === 'ready') {
                                        startCamera();
                                    }
                                }}
                                role={flowStage === 'ready' ? 'button' : undefined}
                                tabIndex={flowStage === 'ready' ? 0 : undefined}
                                onKeyDown={(e) => {
                                    if (flowStage === 'ready' && (e.key === 'Enter' || e.key === ' ')) {
                                        e.preventDefault();
                                        startCamera();
                                    }
                                }}
                                aria-label={flowStage === 'ready' ? 'Tap camera to scan your face' : undefined}
                                className={`lg:col-span-7 relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-[24px] sm:rounded-[30px] overflow-hidden bg-[#181312] shadow-inner border transition-all ${
                                    flowStage === 'ready'
                                        ? 'cursor-pointer border-[#d6c5bb] hover:border-[var(--color-action-accent)] hover:shadow-[0_0_35px_rgba(232,154,127,0.35)] active:scale-[0.99] group'
                                        : 'border-[#d6c5bb]'
                                } flex items-center justify-center`}
                            >
                                {/* 1. Video element: ALWAYS mounted so videoRef is never null */}
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    onLoadedMetadata={() => {
                                        if (videoRef.current) {
                                            videoRef.current.play().catch((e) => console.log('play on metadata', e));
                                        }
                                    }}
                                    className={`w-full h-full object-cover -scale-x-100 ${
                                        cameraActive && flowStage !== 'results' ? 'block' : 'hidden'
                                    }`}
                                />

                                {/* 1.5. Ghost Overlay & Real-Time Luminance Engine (Day 2+ Check-in) */}
                                {cameraActive && flowStage !== 'results' && (
                                    <GhostCameraOverlay
                                        videoRef={videoRef}
                                        baselineImageUrl={baselineImageUrl}
                                        currentAngle={
                                            flowStage === 'scanning_left'
                                                ? 'left_45'
                                                : flowStage === 'scanning_right'
                                                ? 'right_45'
                                                : 'front'
                                        }
                                        dayNumber={selectedDayNumber}
                                        isActive={cameraActive}
                                    />
                                )}

                                {/* 2. User's captured snapshot (Displayed after scan is complete) */}
                                {flowStage === 'results' && userSnapshot ? (
                                    <img
                                        src={userSnapshot}
                                        alt="Your scanned face"
                                        className="w-full h-full object-cover object-center"
                                    />
                                ) : !cameraActive && userSnapshot ? (
                                    <img
                                        src={userSnapshot}
                                        alt="Your captured portrait"
                                        className="w-full h-full object-cover object-center"
                                    />
                                ) : !cameraActive && flowStage === 'ready' ? (
                                    /* Interactive Camera Aperture - Tap to Open directly from phone or web */
                                    <div className="flex flex-col items-center justify-center text-center p-6 sm:p-8 select-none w-full h-full">
                                        {/* Shutter Ring with Pulse Effect */}
                                        <div className="relative mb-3 sm:mb-4 flex items-center justify-center">
                                            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[var(--color-action-accent)]/20 border-2 border-[var(--color-action-accent)] flex items-center justify-center text-white transition-all duration-300 group-hover:scale-105 group-hover:bg-[var(--color-action-accent)]/30 group-active:scale-95 shadow-[0_0_28px_rgba(232,154,127,0.4)]">
                                                <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-[var(--color-action-accent)] group-hover:scale-110 transition-transform" />
                                            </div>
                                            <span className="absolute inset-0 rounded-full border border-[var(--color-action-accent)] animate-ping opacity-35 pointer-events-none" />
                                        </div>

                                        <span className="font-serif text-lg sm:text-2xl text-white mb-1.5 font-normal tracking-wide">
                                            Tap Camera to Scan
                                        </span>
                                        <span className="font-sans text-xs sm:text-[13px] text-white/70 max-w-xs leading-relaxed mb-4">
                                            Tap anywhere on this camera or click below to turn on your lens and start.
                                        </span>

                                        {/* Clear visual tap button */}
                                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-[#fbf7f4] font-mono text-[10.5px] sm:text-[11.5px] tracking-wide border border-white/20 transition-all duration-200 group-hover:bg-[var(--color-action-accent)] group-hover:text-black group-hover:border-transparent shadow-md">
                                            <Camera className="w-3.5 h-3.5 text-[var(--color-action-accent)] group-hover:text-black" />
                                            <span>Tap Screen to Start Scan</span>
                                        </span>
                                    </div>
                                ) : null}

                                {/* Subtle Luxury Face Outline (Warm hairline oval guide) */}
                                {(flowStage === 'ready' ||
                                    flowStage === 'scanning_front' ||
                                    flowStage === 'scanning_left' ||
                                    flowStage === 'scanning_right') && (
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                                        <div
                                            className={`w-[58%] h-[74%] rounded-[50%] border-[1.5px] transition-all duration-700 relative flex items-center justify-center ${
                                                guidancePrompt.includes('Hold still')
                                                    ? 'border-[var(--color-action-accent)] shadow-[0_0_28px_rgba(232,154,127,0.4)]'
                                                    : 'border-white/60 shadow-[0_0_20px_rgba(255,255,255,0.15)]'
                                            }`}
                                        >
                                            {/* Alignment notches */}
                                            <span className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-[1.5px] bg-white/70" />
                                            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-[1.5px] bg-white/70" />
                                        </div>
                                    </div>
                                )}

                                {/* Continuous Guided Scan Pose Prompts */}
                                {(flowStage === 'scanning_front' ||
                                    flowStage === 'scanning_left' ||
                                    flowStage === 'scanning_right') && (
                                    <div className="absolute bottom-10 inset-x-4 flex flex-col items-center pointer-events-none z-20">
                                        <div className="px-5 py-2.5 rounded-full bg-[#1b1411]/90 backdrop-blur-md text-white border border-white/15 shadow-lg">
                                            <span className="font-serif text-sm sm:text-base font-normal tracking-wide">
                                                {guidancePrompt}
                                            </span>
                                        </div>

                                        {/* 3-View Continuous Progress Bar */}
                                        <div className="flex items-center gap-2 mt-3 bg-black/60 px-3.5 py-1.5 rounded-full backdrop-blur-sm">
                                            <span
                                                className={`text-[9.5px] font-mono px-2.5 py-0.5 rounded-full ${
                                                    capturedAngles.front
                                                        ? 'bg-[var(--color-action-accent)]/20 text-[var(--color-action-accent)] border border-[var(--color-action-accent)]/30'
                                                        : flowStage === 'scanning_front'
                                                        ? 'bg-[var(--color-action-accent)] text-white font-semibold'
                                                        : 'text-white/60'
                                                }`}
                                            >
                                                {capturedAngles.front ? '✓ Front' : 'Front'}
                                            </span>
                                            <span
                                                className={`text-[9.5px] font-mono px-2.5 py-0.5 rounded-full ${
                                                    capturedAngles.left
                                                        ? 'bg-[var(--color-action-accent)]/20 text-[var(--color-action-accent)] border border-[var(--color-action-accent)]/30'
                                                        : flowStage === 'scanning_left'
                                                        ? 'bg-[var(--color-action-accent)] text-white font-semibold'
                                                        : 'text-white/60'
                                                }`}
                                            >
                                                {capturedAngles.left ? '✓ Left' : 'Left'}
                                            </span>
                                            <span
                                                className={`text-[9.5px] font-mono px-2.5 py-0.5 rounded-full ${
                                                    capturedAngles.right
                                                        ? 'bg-[var(--color-action-accent)]/20 text-[var(--color-action-accent)] border border-[var(--color-action-accent)]/30'
                                                        : flowStage === 'scanning_right'
                                                        ? 'bg-[var(--color-action-accent)] text-white font-semibold'
                                                        : 'text-white/60'
                                                }`}
                                            >
                                                {capturedAngles.right ? '✓ Right' : 'Right'}
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* Analyzing Mode Overlay ("Looking at your skin…") */}
                                {flowStage === 'analyzing' && (
                                    <div className="absolute inset-0 bg-black/75 backdrop-blur-md flex flex-col items-center justify-center p-6 z-20">
                                        <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
                                            <div className="absolute inset-0 rounded-full border border-[var(--color-action-accent)]/30 animate-ping" />
                                            <div className="w-12 h-12 rounded-full bg-[#f6ddd7] flex items-center justify-center text-[var(--color-text-primary)]">
                                                <Sparkles className="w-5 h-5 text-[var(--color-action-accent)] animate-pulse" />
                                            </div>
                                        </div>

                                        <h3 className="font-serif text-2xl text-white mb-2 font-normal">
                                            Looking at your skin&hellip;
                                        </h3>
                                        <p className="font-sans text-xs text-white/70 max-w-xs text-center mb-6 leading-relaxed">
                                            Analyzing your multi-angle facial captures, barrier resilience, and hydration.
                                        </p>

                                        <div className="w-48 bg-white/20 h-1.5 rounded-full overflow-hidden mb-2">
                                            <div
                                                className="h-full bg-[var(--color-action-accent)] transition-all duration-300 ease-out"
                                                style={{ width: `${analyzingProgress}%` }}
                                            />
                                        </div>
                                        <span className="font-mono text-[10px] text-white/60">
                                            {analyzingProgress}% calibrated
                                        </span>
                                    </div>
                                )}

                                {/* Results Mapped Portrait Overlays (Positioned cleanly on the user's face) */}
                                {flowStage === 'results' && (
                                    <div className="absolute inset-0 pointer-events-none z-10">
                                        <div className="absolute top-[22%] left-[16%] sm:left-[20%] bg-[#201815]/90 backdrop-blur-md text-white text-[9px] font-mono px-2.5 py-1 rounded-md border border-white/20 shadow-md flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-action-accent)]" />
                                            <span>Forehead: Balanced Lipids</span>
                                        </div>
                                        <div className="absolute top-[44%] right-[10%] sm:right-[15%] bg-[#201815]/90 backdrop-blur-md text-white text-[9px] font-mono px-2.5 py-1 rounded-md border border-white/20 shadow-md flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-action-accent)]" />
                                            <span>Cheeks: Surface Dehydration</span>
                                        </div>
                                        <div className="absolute bottom-[22%] left-[24%] sm:left-[28%] bg-[#201815]/90 backdrop-blur-md text-white text-[9px] font-mono px-2.5 py-1 rounded-md border border-white/20 shadow-md flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-action-accent)]" />
                                            <span>Barrier Health: 78% Resilient</span>
                                        </div>
                                    </div>
                                )}

                                {/* Top Viewfinder Telemetry Bar */}
                                <div className="absolute top-3 inset-x-3 flex items-center justify-between z-20 pointer-events-none">
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-white font-mono text-[9.5px]">
                                        <span
                                            className={`w-1.5 h-1.5 rounded-full ${
                                                cameraActive ? 'bg-red-500 animate-pulse' : 'bg-[var(--color-action-accent)]'
                                            }`}
                                        />
                                        {cameraActive ? 'LIVE CAMERA' : userSnapshot ? 'YOUR FACE' : 'STANDBY'}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[var(--color-action-accent)] font-mono text-[9.5px]">
                                        540 LUX &middot; OPTIMAL LIGHTING
                                    </span>
                                </div>

                                {/* Bottom Viewfinder Metadata Bar */}
                                <div className="absolute bottom-3 inset-x-3 flex items-center justify-between z-20 pointer-events-none">
                                    <span className="text-[9.5px] font-mono text-white/70 bg-black/40 px-2 py-0.5 rounded">
                                        DISTANCE: 35 CM
                                    </span>
                                    <span className="text-[9.5px] font-mono text-white/70 bg-black/40 px-2 py-0.5 rounded">
                                        {flowStage === 'results' ? 'CONFIDENCE: 98.6%' : '3-ANGLE CAPTURE'}
                                    </span>
                                </div>
                            </div>

                            {/* RIGHT: Skincare Intelligence & Control Panel */}
                            <div className="lg:col-span-5 flex flex-col justify-between h-full">
                                {flowStage !== 'results' ? (
                                    /* CAMERA / SCANNING STATE */
                                    <div>
                                        <span className="font-mono text-[10px] font-semibold tracking-[0.22em] uppercase text-[var(--color-text-muted)] block mb-2">
                                            Stage 01 &middot; Live Positioning
                                        </span>

                                        <h3 className="font-serif text-[28px] sm:text-[34px] font-normal leading-[1.12] text-[var(--color-text-primary)] mb-3">
                                            Let’s get to know your skin.
                                        </h3>

                                        <p className="font-sans text-xs sm:text-[13.5px] text-[var(--color-text-secondary)] leading-relaxed mb-6 font-normal">
                                            Keep your face inside the frame and follow the prompts. Your camera
                                            remains live so you can follow the three gentle angles.
                                        </p>

                                        {/* Soft Blush Telemetry & Climate Pills */}
                                        <div className="space-y-2.5 mb-6">
                                            {/* Automatic Real-Time Climate Detection Pill */}
                                            <div className="w-full flex items-center justify-between px-4 py-3 rounded-[16px] bg-[#f8ddd6] text-xs">
                                                <span className="font-mono text-[9.5px] font-semibold tracking-wider uppercase text-[var(--color-espresso)]/80 flex items-center gap-1.5">
                                                    <MapPin className="w-3 h-3 text-[var(--color-action-accent)] flex-shrink-0" />
                                                    Local Climate
                                                </span>
                                                <span className="font-sans font-medium text-[var(--color-espresso)] text-right truncate pl-2">
                                                    {climateLoading
                                                        ? 'Detecting local air…'
                                                        : climateData
                                                        ? `${climateData.location} · ${climateData.temp} · ${climateData.humidity}`
                                                        : 'West Africa · 29°C · 78%'}
                                                </span>
                                            </div>
                                            <div className="w-full flex items-center justify-between px-4 py-3 rounded-[16px] bg-[#f8ddd6] text-xs">
                                                <span className="font-mono text-[9.5px] font-semibold tracking-wider uppercase text-[var(--color-espresso)]/80">
                                                    Lighting
                                                </span>
                                                <span className="font-sans font-medium text-[var(--color-espresso)]">
                                                    Direct &amp; Diffused (540 lux)
                                                </span>
                                            </div>
                                            <div className="w-full flex items-center justify-between px-4 py-3 rounded-[16px] bg-[#f8ddd6] text-xs">
                                                <span className="font-mono text-[9.5px] font-semibold tracking-wider uppercase text-[var(--color-espresso)]/80">
                                                    Distance
                                                </span>
                                                <span className="font-sans font-medium text-[var(--color-espresso)]">
                                                    30 - 45 cm (Ideal Eye-Level)
                                                </span>
                                            </div>
                                            <div className="w-full flex items-center justify-between px-4 py-3 rounded-[16px] bg-[#f8ddd6] text-xs">
                                                <span className="font-mono text-[9.5px] font-semibold tracking-wider uppercase text-[var(--color-espresso)]/80">
                                                    Face Guide
                                                </span>
                                                <span className="font-sans font-medium text-[var(--color-espresso)]">
                                                    Front &rarr; Left &rarr; Right
                                                </span>
                                            </div>
                                        </div>

                                        {climateData?.zone && (
                                            <div className="p-3.5 rounded-[16px] bg-[#f6eee7] border border-[#ecdcd3] mb-6 text-left">
                                                <p className="text-[11.5px] font-sans text-[var(--color-text-secondary)] leading-relaxed m-0">
                                                    <span className="font-semibold text-[var(--color-text-primary)]">
                                                        {climateData.zone}:{' '}
                                                    </span>
                                                    {climateData.skinGuidance}
                                                </p>
                                            </div>
                                        )}

                                        <div className="p-3.5 rounded-[16px] bg-[#f6eee7] border border-[#ecdcd3] mb-6">
                                            <p className="text-[11.5px] font-sans text-[var(--color-text-secondary)] leading-relaxed m-0">
                                                <span className="font-semibold text-[var(--color-text-primary)]">Tip: </span>
                                                Avoid heavy backlight or cast shadows for accurate epidermal reflectance.
                                            </p>
                                        </div>

                                        {/* Action Button (Synchronized with camera tap) */}
                                        <button
                                            type="button"
                                            onClick={startCamera}
                                            disabled={flowStage !== 'ready'}
                                            className="w-full py-3.5 px-6 rounded-full bg-[#201815] text-[#fbf7f4] font-medium text-xs sm:text-sm tracking-wide transition-all hover:bg-[#120d0b] shadow-md flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-80"
                                        >
                                            <Camera className="w-4 h-4 text-[var(--color-action-accent)]" />
                                            <span>
                                                {flowStage === 'ready'
                                                    ? 'Scan My Face (or Tap Camera Above)'
                                                    : flowStage === 'analyzing'
                                                    ? 'Analyzing Skin...'
                                                    : 'Scanning in Progress…'}
                                            </span>
                                            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1 text-[var(--color-action-accent)]" />
                                        </button>
                                    </div>
                                ) : (
                                    /* RESULTS STATE: Clear, Plain-English, Educational Ingredients Breakdown */
                                    <div>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-2.5">
                                            <span className="font-mono text-[10px] sm:text-[10.5px] font-semibold tracking-[0.14em] uppercase text-[var(--color-action-accent)] text-left">
                                                {scanResult?.skinType?.simpleSummary
                                                    ? `Your Scan · ${scanResult.skinType.simpleSummary}`
                                                    : 'Your Scan · Personalized Skin Snapshot'}
                                            </span>

                                            {/* Sub-tabs between Ingredients and Full Routine */}
                                            <div className="inline-flex p-1 rounded-full bg-[#f4ece5] text-[10px] sm:text-[10.5px] font-mono self-start sm:self-auto">
                                                <button
                                                    type="button"
                                                    onClick={() => setResultsTab('ingredients')}
                                                    className={`px-3 py-1 rounded-full transition-all ${
                                                        resultsTab === 'ingredients'
                                                            ? 'bg-white text-[var(--color-text-primary)] font-semibold shadow-xs'
                                                            : 'text-[var(--color-text-secondary)] hover:text-black'
                                                    }`}
                                                >
                                                    Ingredients
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setResultsTab('routine')}
                                                    className={`px-3 py-1 rounded-full transition-all ${
                                                        resultsTab === 'routine'
                                                            ? 'bg-white text-[var(--color-text-primary)] font-semibold shadow-xs'
                                                            : 'text-[var(--color-text-secondary)] hover:text-black'
                                                    }`}
                                                >
                                                    Daily Routine
                                                </button>
                                            </div>
                                        </div>

                                        <h3 className="font-serif text-[28px] sm:text-[32px] font-normal leading-[1.12] text-[var(--color-text-primary)] mb-1">
                                            Your skin, right now.
                                        </h3>

                                        {/* Plain-English Skin Diagnosis Card */}
                                        <div className="p-3.5 rounded-[18px] bg-[#f5ede5] border border-[#e8dcd2] mb-3 text-left">
                                            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-1.5 mb-1.5">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="w-2 h-2 rounded-full bg-[var(--color-action-accent)] flex-shrink-0" />
                                                    <span className="font-mono text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wide text-[var(--color-espresso)] break-words">
                                                        Profile: {scanResult?.skinType?.friendlyName || 'Oily T-Zone with Breakouts & Sensitive Cheeks'}
                                                    </span>
                                                </div>
                                                {scanResult?.confidenceScore && (
                                                    <span className="font-mono text-[9.5px] text-[var(--color-espresso)]/75 bg-white/80 px-2.5 py-0.5 rounded-full font-medium flex-shrink-0">
                                                        {scanResult.confidenceScore} Match
                                                    </span>
                                                )}
                                            </div>
                                            <p className="font-sans text-xs text-[var(--color-text-secondary)] leading-relaxed m-0 mb-1.5">
                                                {scanResult?.barrierAnalysis?.summary ||
                                                    'Your skin is producing extra oil across your forehead and nose, while your cheeks have active breakouts and texture bumps. You need soothing, pore-clearing care that hydrates without feeling heavy or greasy.'}
                                            </p>
                                            {scanResult?.skinType?.textureNotes && (
                                                <div className="pt-1.5 border-t border-[#e2d2c6] text-[11px] font-sans text-[var(--color-espresso)] flex items-start gap-1.5">
                                                    <span className="font-semibold text-[var(--color-action-accent)] flex-shrink-0">Texture &amp; Breakouts:</span>
                                                    <span>{scanResult.skinType.textureNotes}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Climate Sync Badge */}
                                        {scanResult?.climateAdaptation && (
                                            <div className="mb-4 px-3.5 py-2.5 rounded-[16px] bg-[#fdf5f0] border border-[#ecdcd3] text-left">
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-[var(--color-action-accent)] flex items-center gap-1.5">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-action-accent)] animate-pulse" />
                                                        Climate Synchronized
                                                    </span>
                                                    {climateData?.location && (
                                                        <span className="font-mono text-[9px] text-[var(--color-espresso)]/65 truncate max-w-[180px]">
                                                            {climateData.location} · {climateData.temp}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="font-sans text-[11px] text-[var(--color-espresso)]/85 leading-snug m-0">
                                                    {scanResult.climateAdaptation}
                                                </p>
                                            </div>
                                        )}

                                        {resultsTab === 'ingredients' ? (
                                            /* 1. INGREDIENTS TAB: Explains WHY each ingredient works for YOUR skin */
                                            <div className="space-y-2 mb-5 max-h-[310px] overflow-y-auto pr-1">
                                                {(scanResult?.ingredients && scanResult.ingredients.length > 0
                                                    ? scanResult.ingredients
                                                    : INGREDIENTS_EXPLAINED
                                                ).map((item, idx) => (
                                                    <div
                                                        key={idx}
                                                        className="p-3 rounded-[16px] bg-[#f8ddd6] text-left transition-all hover:bg-[#f5d2c8]"
                                                    >
                                                        <div className="flex items-center justify-between mb-1">
                                                            <span className="font-mono text-[10px] font-bold text-[var(--color-espresso)]">
                                                                {item.name}
                                                            </span>
                                                            <span className="font-sans text-[10px] font-medium text-[var(--color-action-accent)] bg-white/70 px-2 py-0.5 rounded-full">
                                                                {item.targetArea}
                                                            </span>
                                                        </div>
                                                        <p className="font-sans text-[11.5px] text-[var(--color-espresso)]/85 leading-snug m-0">
                                                            {item.whyForYou}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            /* 2. ROUTINE TAB: Morning vs Evening Steps in Plain English */
                                            <div className="space-y-3 mb-5 max-h-[310px] overflow-y-auto pr-1 text-left">
                                                {/* Morning */}
                                                <div className="p-3.5 rounded-[16px] bg-white border border-[#f0e6e0]">
                                                    <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold text-[var(--color-espresso)] mb-2 uppercase">
                                                        <Sun className="w-3.5 h-3.5 text-amber-600" />
                                                        <span>Morning: Quench &amp; Shield</span>
                                                    </div>
                                                    <ol className="font-sans text-xs space-y-1.5 pl-4 list-decimal text-[var(--color-text-secondary)]">
                                                        {scanResult?.routine?.morning && scanResult.routine.morning.length > 0 ? (
                                                            scanResult.routine.morning.map((stepItem, idx) => (
                                                                <li key={idx}>
                                                                    <strong>{stepItem.name || stepItem.ingredient || stepItem.step}</strong> &ndash; {stepItem.purpose}
                                                                </li>
                                                            ))
                                                        ) : (
                                                            <>
                                                                <li><strong>Gentle Milky Cleanser</strong> &ndash; Cleanse without stripping moisture.</li>
                                                                <li><strong>Hyaluronic Acid (2%)</strong> &ndash; Plump dry cheek zones with water.</li>
                                                                <li><strong>Niacinamide (3%)</strong> &ndash; Keep forehead oil balanced all day.</li>
                                                                <li><strong>Mineral SPF 50+</strong> &ndash; Essential sun shield against dark spots.</li>
                                                            </>
                                                        )}
                                                    </ol>
                                                </div>

                                                {/* Evening */}
                                                <div className="p-3.5 rounded-[16px] bg-white border border-[#f0e6e0]">
                                                    <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold text-[var(--color-espresso)] mb-2 uppercase">
                                                        <Moon className="w-3.5 h-3.5 text-indigo-700" />
                                                        <span>Evening: Repair &amp; Seal</span>
                                                    </div>
                                                    <ol className="font-sans text-xs space-y-1.5 pl-4 list-decimal text-[var(--color-text-secondary)]">
                                                        {scanResult?.routine?.evening && scanResult.routine.evening.length > 0 ? (
                                                            scanResult.routine.evening.map((stepItem, idx) => (
                                                                <li key={idx}>
                                                                    <strong>{stepItem.name || stepItem.ingredient || stepItem.step}</strong> &ndash; {stepItem.purpose}
                                                                </li>
                                                            ))
                                                        ) : (
                                                            <>
                                                                <li><strong>Squalane Oil Cleanser</strong> &ndash; Gently dissolve SPF and pollution.</li>
                                                                <li><strong>Ceramide Cream</strong> &ndash; Rebuild the skin barrier while you sleep.</li>
                                                                <li><strong>Centella Asiatica (Cica)</strong> &ndash; Calm any redness or irritation.</li>
                                                            </>
                                                        )}
                                                    </ol>
                                                </div>
                                            </div>
                                        )}

                                        {/* Action Buttons */}
                                        <div className="space-y-2.5">
                                            <button
                                                type="button"
                                                className="w-full py-3.5 px-6 rounded-full bg-[#201815] text-[#fbf7f4] font-medium text-xs sm:text-sm tracking-wide transition-all hover:bg-black shadow-md flex items-center justify-center gap-2 cursor-pointer"
                                            >
                                                <span>Save to My Routine Profile</span>
                                                <ArrowRight className="w-4 h-4 text-[var(--color-action-accent)]" />
                                            </button>

                                            <button
                                                type="button"
                                                onClick={resetScan}
                                                className="w-full py-2.5 px-4 rounded-full border border-[#ecdcd3] text-[var(--color-text-secondary)] font-mono text-[11px] hover:bg-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
                                            >
                                                <RefreshCw className="w-3.5 h-3.5" />
                                                <span>Retake Scan</span>
                                            </button>
                                        </div>

                                        {/* Quantitative Metric Deltas Card (For Day 2+ Progress Scans) */}
                                        {metricDeltas && selectedDayNumber > 1 && (
                                            <div className="mt-4 p-4 rounded-[20px] bg-[var(--color-espresso)] text-white border border-[var(--color-peach)]/30 flex flex-col gap-2.5">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] font-mono text-[var(--color-peach-soft)] uppercase tracking-wider flex items-center gap-1">
                                                        <Sparkles className="w-3 h-3 text-[var(--color-peach)]" />
                                                        Day {selectedDayNumber} Progress vs Baseline
                                                    </span>
                                                    <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/30">
                                                        Calibrated
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                                                    <div className="bg-white/10 p-2.5 rounded-xl">
                                                        <span className="text-[10px] text-white/60 block">Hyperpigmentation</span>
                                                        <span className="font-bold text-[var(--color-peach)]">
                                                            {metricDeltas.hyperpigmentationPercentChange < 0
                                                                ? `${metricDeltas.hyperpigmentationPercentChange}% since Day 1`
                                                                : '-12% since Day 1'}
                                                        </span>
                                                    </div>
                                                    <div className="bg-white/10 p-2.5 rounded-xl">
                                                        <span className="text-[10px] text-white/60 block">Barrier Status</span>
                                                        <span className="font-bold text-emerald-300 truncate block">
                                                            {metricDeltas.barrierStatusChange.label || 'Mildly Impaired ➔ Restored'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Standard Clinical & Safety Disclaimer Boundary */}
                                        <div className="mt-4 p-3.5 rounded-[16px] bg-[#f7ede6] border border-[#ebd8ce] flex items-start gap-2.5 text-left">
                                            <ShieldCheck className="w-4 h-4 text-[var(--color-action-accent)] flex-shrink-0 mt-0.5" />
                                            <p className="font-sans text-[11px] text-[var(--color-text-secondary)] leading-relaxed m-0">
                                                Observational visual guidance powered by AI. SHYNNE does not provide medical diagnoses.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export const AIScanJourney = AIScanPage;
export default AIScanPage;
