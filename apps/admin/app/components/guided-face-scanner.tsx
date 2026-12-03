'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    Camera,
    CameraOff,
    RefreshCw,
    UploadCloud,
    AlertCircle,
    Check,
    FlipHorizontal,
    FlipVertical,
    Sparkles,
} from 'lucide-react';

export type ScanAngleKey = 'front' | 'left' | 'right';

export interface CapturedAnglesMap {
    front?: string;
    left?: string;
    right?: string;
}

interface GuidedFaceScannerProps {
    initialAngles?: CapturedAnglesMap;
    onComplete: (angles: { front: string; left?: string; right?: string }) => void;
    onCancel?: () => void;
    submitLabel?: string;
    isSubmitting?: boolean;
    dayBadge?: string;
}

const ANGLE_ORDER: ScanAngleKey[] = ['front', 'left', 'right'];

const ANGLE_META: Record<
    ScanAngleKey,
    { title: string; shortLabel: string; direction: string; sub: string }
> = {
    front: {
        title: '1. Front View',
        shortLabel: 'Front',
        direction: 'Look straight ahead · Align eyes & chin inside the oval',
        sub: 'Center',
    },
    left: {
        title: '2. Left Profile',
        shortLabel: 'Left 45°',
        direction: 'Slowly turn your head 45° to your LEFT',
        sub: '45° Left',
    },
    right: {
        title: '3. Right Profile',
        shortLabel: 'Right 45°',
        direction: 'Slowly turn your head 45° to your RIGHT',
        sub: '45° Right',
    },
};

/**
 * Shared 3-angle guided facial scanner with proper front-camera mirroring,
 * orientation flip toggles, real-time lighting/presence checks, and auto countdown.
 */
export function GuidedFaceScanner({
    initialAngles,
    onComplete,
    onCancel,
    submitLabel = 'Analyze All 3 Angles',
    isSubmitting = false,
    dayBadge,
}: GuidedFaceScannerProps) {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const analysisCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const [angles, setAngles] = useState<CapturedAnglesMap>(initialAngles || {});
    const [activeAngle, setActiveAngle] = useState<ScanAngleKey>('front');
    const [phase, setPhase] = useState<'scanning' | 'review'>(
        initialAngles?.front && initialAngles?.left && initialAngles?.right ? 'review' : 'scanning'
    );
    const [retakeTarget, setRetakeTarget] = useState<ScanAngleKey | null>(null);

    const [isCameraActive, setIsCameraActive] = useState(false);
    const [isCameraBlocked, setIsCameraBlocked] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);

    // Orientation controls: horizontal mirror is ON by default for natural selfie view
    const [mirrorHorizontal, setMirrorHorizontal] = useState(true);
    const [flipVertical, setFlipVertical] = useState(false);

    // Real-time lighting & framing telemetry
    const [estimatedLux, setEstimatedLux] = useState<number>(500);
    const [guidanceWarning, setGuidanceWarning] = useState<string | null>(null);
    const [isFrameReady, setIsFrameReady] = useState<boolean>(true);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [autoScanEnabled, setAutoScanEnabled] = useState<boolean>(true);

    const stopCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
        setIsCameraActive(false);
    }, []);

    const startCamera = useCallback(async () => {
        setIsCameraBlocked(false);
        setCameraError(null);
        try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                setIsCameraBlocked(true);
                setCameraError('Camera API is unavailable on this browser. Please upload photos below.');
                return;
            }

            if (streamRef.current) {
                streamRef.current.getTracks().forEach((t) => t.stop());
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'user',
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                },
                audio: false,
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.play().catch(() => {});
            }
            setIsCameraActive(true);
        } catch (err: any) {
            setIsCameraBlocked(true);
            setCameraError(err?.message || 'Camera permission denied or busy. Use Upload Photo below.');
        }
    }, []);

    // Start camera while scanning, stop when entering review or unmounting
    useEffect(() => {
        if (phase === 'scanning') {
            startCamera();
        } else {
            stopCamera();
        }
        return () => {
            stopCamera();
        };
    }, [phase, startCamera, stopCamera]);

    // Real-time lighting & framing check: prevents capturing dark/occluded frames
    useEffect(() => {
        if (!isCameraActive || phase !== 'scanning') return;

        let rafId: number;
        let lastCheck = 0;

        const checkFrame = (ts: number) => {
            if (ts - lastCheck > 180 && videoRef.current) {
                lastCheck = ts;
                const video = videoRef.current;
                if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
                    if (!analysisCanvasRef.current) {
                        analysisCanvasRef.current = document.createElement('canvas');
                        analysisCanvasRef.current.width = 64;
                        analysisCanvasRef.current.height = 48;
                    }
                    const canvas = analysisCanvasRef.current;
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    if (ctx) {
                        ctx.drawImage(video, 0, 0, 64, 48);
                        const data = ctx.getImageData(0, 0, 64, 48).data;
                        let totalLum = 0;
                        let centerLum = 0;
                        let centerCount = 0;
                        let sumSq = 0;

                        for (let y = 0; y < 48; y++) {
                            for (let x = 0; x < 64; x++) {
                                const idx = (y * 64 + x) * 4;
                                const lum = 0.2126 * data[idx] + 0.7152 * data[idx + 1] + 0.0722 * data[idx + 2];
                                totalLum += lum;
                                if (x >= 18 && x <= 46 && y >= 10 && y <= 38) {
                                    centerLum += lum;
                                    sumSq += lum * lum;
                                    centerCount++;
                                }
                            }
                        }

                        const avgLum = totalLum / (64 * 48);
                        const lux = Math.round((avgLum / 255) * 850);
                        const centerMean = centerLum / Math.max(1, centerCount);
                        const variance = sumSq / Math.max(1, centerCount) - centerMean * centerMean;

                        setEstimatedLux(lux);

                        if (lux < 120 || variance < 35) {
                            setGuidanceWarning('Face not clearly visible or too dark — uncover camera & face soft light');
                            setIsFrameReady(false);
                        } else if (lux < 250) {
                            setGuidanceWarning('Lighting is dim (< 250 Lux) — face a window or brighter lamp');
                            setIsFrameReady(true);
                        } else if (lux > 810) {
                            setGuidanceWarning('Harsh glare detected — step slightly out of direct backlight');
                            setIsFrameReady(true);
                        } else {
                            setGuidanceWarning(null);
                            setIsFrameReady(true);
                        }
                    }
                }
            }
            rafId = requestAnimationFrame(checkFrame);
        };

        rafId = requestAnimationFrame(checkFrame);
        return () => cancelAnimationFrame(rafId);
    }, [isCameraActive, phase]);

    const captureCurrentFrame = useCallback((): string | null => {
        const video = videoRef.current;
        if (!video || !video.videoWidth || !video.videoHeight) {
            setCameraError('Camera stream is still warming up. Please wait a second.');
            return null;
        }

        const canvas = captureCanvasRef.current || document.createElement('canvas');
        captureCanvasRef.current = canvas;

        // Compress cleanly to max 720px wide for fast OpenRouter & MongoDB handling
        const targetWidth = Math.min(720, video.videoWidth);
        const targetHeight = Math.round((video.videoHeight / video.videoWidth) * targetWidth) || 540;
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) return null;

        ctx.save();
        ctx.translate(
            mirrorHorizontal ? canvas.width : 0,
            flipVertical ? canvas.height : 0
        );
        ctx.scale(mirrorHorizontal ? -1 : 1, flipVertical ? -1 : 1);
        ctx.drawImage(video, 0, 0, targetWidth, targetHeight);
        ctx.restore();

        return canvas.toDataURL('image/jpeg', 0.84);
    }, [mirrorHorizontal, flipVertical]);

    const commitCapturedAngle = useCallback(
        (angle: ScanAngleKey, dataUrl: string) => {
            setAngles((prev) => {
                const next = { ...prev, [angle]: dataUrl };
                if (retakeTarget === angle) {
                    setRetakeTarget(null);
                    setPhase('review');
                } else {
                    const nextMissing = ANGLE_ORDER.find((k) => k !== angle && !next[k]);
                    if (nextMissing) {
                        setActiveAngle(nextMissing);
                    } else {
                        setPhase('review');
                    }
                }
                return next;
            });
        },
        [retakeTarget]
    );

    const handleManualCapture = () => {
        setCountdown(null);
        const snap = captureCurrentFrame();
        if (snap) {
            commitCapturedAngle(activeAngle, snap);
        }
    };

    // Guided 3-2-1 automatic scan loop: waits if frame is blocked/dark, never closes before capturing missing angles
    useEffect(() => {
        if (phase !== 'scanning' || !isCameraActive || !autoScanEnabled || !isFrameReady) {
            setCountdown(null);
            return;
        }

        let cancelled = false;
        const timers: ReturnType<typeof setTimeout>[] = [];

        const schedule = (fn: () => void, ms: number) => {
            const id = setTimeout(() => {
                if (!cancelled) fn();
            }, ms);
            timers.push(id);
        };

        setCountdown(null);
        schedule(() => {
            setCountdown(3);
            schedule(() => {
                setCountdown(2);
                schedule(() => {
                    setCountdown(1);
                    schedule(() => {
                        setCountdown(null);
                        const snap = captureCurrentFrame();
                        if (snap) {
                            commitCapturedAngle(activeAngle, snap);
                        }
                    }, 950);
                }, 950);
            }, 950);
        }, 1400);

        return () => {
            cancelled = true;
            timers.forEach(clearTimeout);
        };
    }, [phase, activeAngle, isCameraActive, autoScanEnabled, isFrameReady, captureCurrentFrame, commitCapturedAngle]);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            if (typeof ev.target?.result === 'string') {
                commitCapturedAngle(activeAngle, ev.target.result);
            }
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const startRetake = (angle: ScanAngleKey) => {
        setRetakeTarget(angle);
        setActiveAngle(angle);
        setPhase('scanning');
    };

    const handleSubmit = () => {
        const front = angles.front || angles.left || angles.right;
        if (!front) return;
        onComplete({
            front,
            left: angles.left,
            right: angles.right,
        });
    };

    const videoTransform = `${mirrorHorizontal ? 'scaleX(-1) ' : ''}${flipVertical ? 'scaleY(-1)' : ''}`.trim() || undefined;
    const capturedCount = ANGLE_ORDER.filter((k) => Boolean(angles[k])).length;

    return (
        <div className="flex flex-col gap-3 w-full">
            {/* 3-Angle Step Indicator Bar */}
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-white rounded-2xl border border-[#E5DDD2]">
                {ANGLE_ORDER.map((key) => {
                    const meta = ANGLE_META[key];
                    const isDone = Boolean(angles[key]);
                    const isCurrent = phase === 'scanning' && activeAngle === key;
                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => {
                                setRetakeTarget(null);
                                setActiveAngle(key);
                                setPhase('scanning');
                            }}
                            className={`py-2 px-1.5 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                                isCurrent
                                    ? 'bg-[#1C1614] text-white shadow-xs'
                                    : isDone
                                    ? 'bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA]'
                                    : 'text-[#6A5F57] hover:bg-[#FAF8F5]'
                            }`}
                        >
                            <div className="flex items-center gap-1">
                                <span className="text-[11px] font-mono font-bold">{meta.title}</span>
                                {isDone && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>
                            <span className={`text-[9px] font-mono ${isCurrent ? 'text-white/70' : 'text-[#8A7F77]'}`}>
                                {meta.sub}
                            </span>
                        </button>
                    );
                })}
            </div>

            {phase === 'scanning' ? (
                <>
                    {/* Live Guided Viewfinder */}
                    <div className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-3xl overflow-hidden bg-[#181312] border border-[#E5DDD2] flex items-center justify-center shadow-inner">
                        {isCameraBlocked ? (
                            <div className="flex flex-col items-center gap-3 p-6 text-center text-white">
                                <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-300 flex items-center justify-center">
                                    <CameraOff className="w-6 h-6" />
                                </div>
                                <span className="text-xs font-mono font-bold">Camera Unavailable</span>
                                <p className="text-[11px] text-white/75 max-w-xs m-0">
                                    Camera permissions are blocked or no webcam was found. Use &quot;Upload Photo&quot; below for {ANGLE_META[activeAngle].shortLabel}.
                                </p>
                            </div>
                        ) : (
                            <video
                                ref={videoRef}
                                autoPlay
                                playsInline
                                muted
                                style={{ transform: videoTransform }}
                                className="w-full h-full object-cover"
                            />
                        )}

                        {/* Top Bar: Angle Badge, Lux Meter & Orientation Fix Buttons */}
                        <div className="absolute top-3 inset-x-3 z-20 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-[#1C1614]/85 text-white border border-white/15 font-bold">
                                    {ANGLE_META[activeAngle].shortLabel} ({capturedCount}/3)
                                </span>
                                {dayBadge && (
                                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-[#1C1614]/85 text-[#F6DDD7] border border-white/15">
                                        {dayBadge}
                                    </span>
                                )}
                                <span className="px-2 py-1 rounded-full text-[10px] font-mono bg-[#1C1614]/80 text-white/85 border border-white/15">
                                    {estimatedLux} Lux
                                </span>
                            </div>

                            {/* Quick Orientation Fix Buttons (Solves reversed left/right or upside-down cameras) */}
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setMirrorHorizontal((v) => !v)}
                                    title="Flip Left/Right Mirror"
                                    className={`px-2 py-1 rounded-full text-[10px] font-mono border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                        mirrorHorizontal
                                            ? 'bg-[#1C1614]/90 text-[#E89A7F] border-[#E89A7F]/50'
                                            : 'bg-white/90 text-[#1C1614] border-black/10'
                                    }`}
                                >
                                    <FlipHorizontal className="w-3 h-3" />
                                    <span>Mirror</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFlipVertical((v) => !v)}
                                    title="Flip Up/Down Orientation"
                                    className={`px-2 py-1 rounded-full text-[10px] font-mono border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                        flipVertical
                                            ? 'bg-[#E89A7F] text-[#1C1614] border-[#E89A7F] font-bold'
                                            : 'bg-[#1C1614]/90 text-white/90 border-white/20'
                                    }`}
                                >
                                    <FlipVertical className="w-3 h-3" />
                                    <span>Flip ↕</span>
                                </button>
                            </div>
                        </div>

                        {/* Guidance Warning Pill */}
                        {guidanceWarning && isCameraActive && (
                            <div className="absolute top-12 inset-x-4 z-20 flex justify-center pointer-events-none">
                                <div className="px-3.5 py-1.5 rounded-full bg-[#1C1614]/95 border border-[#E89A7F]/50 text-[#FAD4C7] text-[11px] font-mono flex items-center gap-1.5 shadow-md">
                                    <AlertCircle className="w-3.5 h-3.5 text-[#E89A7F] shrink-0" />
                                    <span>{guidanceWarning}</span>
                                </div>
                            </div>
                        )}

                        {/* SVG Face Contour & 45° Angle Arrows */}
                        {!isCameraBlocked && (
                            <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
                                <svg
                                    viewBox="0 0 240 300"
                                    className="w-48 h-60 sm:w-56 sm:h-72 overflow-visible"
                                    fill="none"
                                >
                                    <path
                                        d="M 120 30 C 70 30 42 75 42 135 C 42 200 72 265 120 272 C 168 265 198 200 198 135 C 198 75 170 30 120 30 Z"
                                        stroke={countdown !== null ? 'rgba(232, 154, 127, 0.95)' : 'rgba(246, 221, 215, 0.88)'}
                                        strokeWidth="2.5"
                                        strokeDasharray="6 6"
                                    />
                                    {/* Center nose bridge / eye alignment guide */}
                                    <line
                                        x1={activeAngle === 'front' ? 120 : activeAngle === 'left' ? 98 : 142}
                                        y1="115"
                                        x2={activeAngle === 'front' ? 120 : activeAngle === 'left' ? 92 : 148}
                                        y2="175"
                                        stroke="rgba(232, 154, 127, 0.85)"
                                        strokeWidth="1.5"
                                    />
                                    {activeAngle === 'left' && (
                                        <g transform="translate(20, 62)">
                                            <circle cx="16" cy="16" r="16" fill="rgba(28,22,20,0.85)" stroke="#E89A7F" strokeWidth="1.5" />
                                            <text x="16" y="20" textAnchor="middle" fill="#E89A7F" fontSize="10" fontFamily="monospace" fontWeight="bold">
                                                ← 45°
                                            </text>
                                        </g>
                                    )}
                                    {activeAngle === 'right' && (
                                        <g transform="translate(188, 62)">
                                            <circle cx="16" cy="16" r="16" fill="rgba(28,22,20,0.85)" stroke="#E89A7F" strokeWidth="1.5" />
                                            <text x="16" y="20" textAnchor="middle" fill="#E89A7F" fontSize="10" fontFamily="monospace" fontWeight="bold">
                                                45° →
                                            </text>
                                        </g>
                                    )}
                                </svg>
                            </div>
                        )}

                        {/* Active 3-2-1 Countdown Overlay */}
                        {countdown !== null && (
                            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
                                <div className="w-20 h-20 rounded-full bg-[#1C1614]/95 border-2 border-[#E89A7F] flex items-center justify-center shadow-lg">
                                    <span className="text-4xl font-mono font-bold text-[#E89A7F]">{countdown}</span>
                                </div>
                                <span className="mt-2 px-3 py-1 rounded-full bg-[#1C1614]/90 text-[#FAD4C7] text-[10px] font-mono uppercase tracking-widest border border-[#E89A7F]/30">
                                    Hold Still...
                                </span>
                            </div>
                        )}

                        {/* Bottom Direction Banner */}
                        <div className="absolute bottom-3 inset-x-4 z-20 flex justify-center pointer-events-none">
                            <div className="px-4 py-1.5 rounded-full bg-[#1C1614]/90 backdrop-blur-md text-white text-[11px] font-mono border border-[#E89A7F]/30 text-center">
                                {ANGLE_META[activeAngle].direction}
                            </div>
                        </div>
                    </div>

                    <canvas ref={captureCanvasRef} className="hidden" />

                    {cameraError && (
                        <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{cameraError}</span>
                        </div>
                    )}

                    {/* Scanner Action Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                        {!isCameraBlocked && (
                            <>
                                <button
                                    type="button"
                                    onClick={handleManualCapture}
                                    disabled={!isCameraActive}
                                    className="flex-1 py-2.5 px-4 rounded-xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                                >
                                    <Camera className="w-3.5 h-3.5 text-[#E89A7F]" />
                                    <span>Capture {ANGLE_META[activeAngle].shortLabel} Now</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setAutoScanEnabled((v) => !v)}
                                    className={`py-2.5 px-3.5 rounded-xl border font-mono text-xs font-medium cursor-pointer transition-all ${
                                        autoScanEnabled
                                            ? 'bg-[#EBF4E8] border-[#CFE5CA] text-[#2F6B38]'
                                            : 'bg-white border-[#E2D9CE] text-[#6A5F57]'
                                    }`}
                                >
                                    {autoScanEnabled ? 'Auto-Scan: ON' : 'Auto-Scan: OFF'}
                                </button>
                            </>
                        )}

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="py-2.5 px-3.5 rounded-xl bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all inline-flex items-center gap-1.5 cursor-pointer"
                        >
                            <UploadCloud className="w-3.5 h-3.5 text-[#9E4D36]" />
                            <span>Upload {ANGLE_META[activeAngle].shortLabel}</span>
                        </button>

                        {capturedCount > 0 && (
                            <button
                                type="button"
                                onClick={() => setPhase('review')}
                                className="py-2.5 px-3.5 rounded-xl bg-[#FBEAE3] border border-[#F2D5CA] text-[#9E4D36] font-mono text-xs font-bold hover:bg-[#f7ddd2] cursor-pointer"
                            >
                                Review ({capturedCount}/3)
                            </button>
                        )}
                    </div>
                </>
            ) : (
                /* 3-Angle Review & Retake Grid before closing or submitting */
                <div className="flex flex-col gap-3">
                    <div className="grid grid-cols-3 gap-2.5">
                        {ANGLE_ORDER.map((key) => {
                            const img = angles[key];
                            return (
                                <div
                                    key={key}
                                    className="flex flex-col gap-1.5 p-2 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD2]"
                                >
                                    <div className="relative aspect-[3/4] rounded-xl overflow-hidden bg-[#EAE2D8]">
                                        {img ? (
                                            <img
                                                src={img}
                                                alt={`${ANGLE_META[key].shortLabel} angle`}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-[10px] font-mono text-[#8A7F77] text-center p-2">
                                                Missing angle
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between px-0.5">
                                        <span className="text-[10px] font-mono font-bold text-[#1C1614]">
                                            {ANGLE_META[key].shortLabel}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => startRetake(key)}
                                            className="text-[10px] font-mono text-[#9E4D36] hover:underline font-bold cursor-pointer inline-flex items-center gap-0.5"
                                        >
                                            <RefreshCw className="w-2.5 h-2.5" />
                                            <span>{img ? 'Retake' : 'Scan'}</span>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex items-center gap-2.5 pt-1">
                        <button
                            type="button"
                            onClick={() => {
                                setRetakeTarget(null);
                                setActiveAngle('front');
                                setPhase('scanning');
                            }}
                            className="px-4 py-2.5 rounded-xl bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] cursor-pointer inline-flex items-center gap-1.5"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Rescan All</span>
                        </button>
                        {onCancel && (
                            <button
                                type="button"
                                onClick={onCancel}
                                className="px-4 py-2.5 rounded-xl bg-white border border-[#E2D9CE] text-[#6A5F57] font-mono text-xs cursor-pointer"
                            >
                                Cancel
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={isSubmitting || !angles.front}
                            className="flex-1 py-2.5 px-4 rounded-xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                            {isSubmitting ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <Sparkles className="w-3.5 h-3.5 text-[#E89A7F]" />
                            )}
                            <span>{isSubmitting ? 'Running Qwen AI Scan...' : submitLabel}</span>
                        </button>
                    </div>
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
    );
}
