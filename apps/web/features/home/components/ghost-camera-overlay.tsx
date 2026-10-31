'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sun, AlertCircle, Camera, CheckCircle2 } from 'lucide-react';

export type ScanAngle = 'front' | 'left_45' | 'right_45';

interface CameraViewfinderOverlayProps {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    currentAngle: ScanAngle;
    countdown?: number | null; // 3, 2, 1, or null
    isAligned?: boolean;
    onAngleChange?: (angle: ScanAngle) => void;
    dayNumber?: number;
    className?: string;
    isActive: boolean;
    baselineImageUrl?: string | null; // Kept for backwards compatibility, not rendered as ghost
}

export function GhostCameraOverlay({
    videoRef,
    currentAngle,
    countdown = null,
    isAligned = true,
    onAngleChange,
    dayNumber = 1,
    className = '',
    isActive,
}: CameraViewfinderOverlayProps) {
    // 1. Real-time Luminance State
    const [estimatedLux, setEstimatedLux] = useState<number>(540);
    const [lightingWarning, setLightingWarning] = useState<string | null>(null);
    const [isLightingOptimal, setIsLightingOptimal] = useState<boolean>(true);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    // Real-time WebRTC stream luminance calculation
    useEffect(() => {
        if (!isActive) return;

        let animationFrameId: number;
        let lastSampleTime = 0;

        const sampleLuminance = (timestamp: number) => {
            if (timestamp - lastSampleTime > 150 && videoRef.current) {
                lastSampleTime = timestamp;
                const video = videoRef.current;

                if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
                    if (!canvasRef.current) {
                        canvasRef.current = document.createElement('canvas');
                        canvasRef.current.width = 64;
                        canvasRef.current.height = 48;
                    }
                    const canvas = canvasRef.current;
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });

                    if (ctx) {
                        ctx.drawImage(video, 0, 0, 64, 48);
                        const frame = ctx.getImageData(0, 0, 64, 48);
                        const data = frame.data;
                        let totalLuminance = 0;
                        const pixelCount = data.length / 4;

                        for (let i = 0; i < data.length; i += 4) {
                            const r = data[i];
                            const g = data[i + 1];
                            const b = data[i + 2];
                            const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                            totalLuminance += lum;
                        }

                        const avgLum = totalLuminance / pixelCount;
                        const calculatedLux = Math.round((avgLum / 255) * 850);
                        setEstimatedLux(calculatedLux);

                        if (calculatedLux < 280) {
                            setLightingWarning('Lighting is dim (< 280 Lux) — face a soft window or lamp');
                            setIsLightingOptimal(false);
                        } else if (calculatedLux > 800) {
                            setLightingWarning('Over-exposed glare detected — avoid direct harsh backlighting');
                            setIsLightingOptimal(false);
                        } else {
                            setLightingWarning(null);
                            setIsLightingOptimal(true);
                        }
                    }
                }
            }
            animationFrameId = requestAnimationFrame(sampleLuminance);
        };

        animationFrameId = requestAnimationFrame(sampleLuminance);
        return () => cancelAnimationFrame(animationFrameId);
    }, [isActive, videoRef]);

    const strokeColor = countdown !== null && countdown > 0
        ? 'rgba(232, 154, 127, 0.95)' // SHYNNE Peach (--color-peach) during active countdown
        : isAligned
        ? 'rgba(246, 221, 215, 0.85)' // SHYNNE Blush (--color-blush)
        : 'rgba(255, 255, 255, 0.65)'; // Clean hairline white while framing

    return (
        <div className={`absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 sm:p-5 select-none ${className}`}>
            {/* Top Bar: Ambient Lighting Warning & Pose Indicator */}
            <div className="w-full flex flex-col items-center gap-2 pointer-events-auto">
                {/* Luminance Warning Banner */}
                {lightingWarning && (
                    <div className="w-full max-w-md bg-[var(--color-espresso)]/95 backdrop-blur-md text-[var(--color-peach-soft)] border border-[var(--color-peach)]/40 rounded-full px-4 py-1.5 flex items-center justify-between shadow-lg text-[11px] sm:text-xs font-mono">
                        <div className="flex items-center gap-2 truncate">
                            <AlertCircle className="w-4 h-4 text-[var(--color-peach)] flex-shrink-0 animate-pulse" />
                            <span className="truncate">{lightingWarning}</span>
                        </div>
                        <span className="font-bold text-white flex-shrink-0 ml-2">{estimatedLux} LUX</span>
                    </div>
                )}

                {/* Status Bar: Pose Angle Selector + Live LUX Pill */}
                <div className="flex items-center justify-between w-full max-w-lg">
                    {/* Multi-angle pose guide selector */}
                    <div className="inline-flex items-center gap-1 bg-[var(--color-espresso)]/90 backdrop-blur-md p-1 rounded-full border border-white/15">
                        <button
                            type="button"
                            onClick={() => onAngleChange?.('front')}
                            className={`px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono transition-all ${
                                currentAngle === 'front'
                                    ? 'bg-[var(--color-peach)] text-[var(--color-espresso)] font-bold shadow-sm'
                                    : 'text-white/75 hover:text-white'
                            }`}
                        >
                            Front
                        </button>
                        <button
                            type="button"
                            onClick={() => onAngleChange?.('left_45')}
                            className={`px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono transition-all ${
                                currentAngle === 'left_45'
                                    ? 'bg-[var(--color-peach)] text-[var(--color-espresso)] font-bold shadow-sm'
                                    : 'text-white/75 hover:text-white'
                            }`}
                        >
                            Left 45°
                        </button>
                        <button
                            type="button"
                            onClick={() => onAngleChange?.('right_45')}
                            className={`px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono transition-all ${
                                currentAngle === 'right_45'
                                    ? 'bg-[var(--color-peach)] text-[var(--color-espresso)] font-bold shadow-sm'
                                    : 'text-white/75 hover:text-white'
                            }`}
                        >
                            Right 45°
                        </button>
                    </div>

                    {/* Real-time Lux Monitor Badge Aligned to Brand Neutral & Peach */}
                    <div
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono backdrop-blur-md border ${
                            isLightingOptimal
                                ? 'bg-[var(--color-espresso)]/85 border-[var(--color-peach)]/30 text-[var(--color-peach-soft)]'
                                : 'bg-[var(--color-espresso)]/95 border-[var(--color-peach)] text-[var(--color-peach)]'
                        }`}
                    >
                        <Sun className={`w-3 h-3 ${isLightingOptimal ? 'text-[var(--color-peach)]' : 'text-[var(--color-peach)] animate-pulse'}`} />
                        <span>{estimatedLux} LUX</span>
                        {isLightingOptimal && <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-peach)]" />}
                    </div>
                </div>
            </div>

            {/* Center Area: Clean Mirror Alignment Oval Contour & Animated Countdown */}
            <div className="relative flex-1 flex items-center justify-center pointer-events-none">
                {/* SVG Alignment Contour Guide (Clean mirror frame — no ghost image) */}
                <div className="relative w-[72%] sm:w-[60%] h-[82%] max-w-[340px] pointer-events-none flex items-center justify-center">
                    <svg
                        viewBox="0 0 240 320"
                        className="w-full h-full drop-shadow-[0_0_16px_rgba(0,0,0,0.6)] transition-all duration-300"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        {/* Dynamic Face Framing Oval */}
                        <ellipse
                            cx="120"
                            cy="155"
                            rx={currentAngle === 'front' ? '78' : '70'}
                            ry="108"
                            stroke={strokeColor}
                            strokeWidth={countdown !== null ? '3' : '2'}
                            strokeDasharray={countdown !== null ? 'none' : '8 5'}
                            className="transition-colors duration-300"
                        />

                        {/* Soft eye level notch */}
                        <line
                            x1={currentAngle === 'front' ? '54' : currentAngle === 'left_45' ? '44' : '70'}
                            y1="135"
                            x2={currentAngle === 'front' ? '186' : currentAngle === 'left_45' ? '172' : '196'}
                            y2="135"
                            stroke={strokeColor}
                            strokeWidth="1.5"
                            strokeDasharray="4 4"
                            opacity="0.8"
                        />

                        {/* Nose bridge alignment indicator */}
                        <line
                            x1={currentAngle === 'front' ? '120' : currentAngle === 'left_45' ? '98' : '142'}
                            y1="118"
                            x2={currentAngle === 'front' ? '120' : currentAngle === 'left_45' ? '94' : '146'}
                            y2="175"
                            stroke={strokeColor}
                            strokeWidth="1.5"
                            opacity="0.8"
                        />

                        {/* Chin resting guide */}
                        <path
                            d={
                                currentAngle === 'front'
                                    ? 'M 100 255 Q 120 263 140 255'
                                    : currentAngle === 'left_45'
                                    ? 'M 90 252 Q 108 260 128 253'
                                    : 'M 112 253 Q 132 260 150 252'
                            }
                            stroke={strokeColor}
                            strokeWidth="2.5"
                        />

                        {/* Angle direction arrows */}
                        {currentAngle === 'left_45' && (
                            <g transform="translate(36, 60)">
                                <circle cx="12" cy="12" r="14" fill="rgba(43,29,26,0.8)" stroke="rgba(232,154,127,0.9)" strokeWidth="1.5" />
                                <text x="12" y="16" textAnchor="middle" fill="#e89a7f" fontSize="10" fontFamily="monospace" fontWeight="bold">
                                    ← 45°
                                </text>
                            </g>
                        )}
                        {currentAngle === 'right_45' && (
                            <g transform="translate(178, 60)">
                                <circle cx="12" cy="12" r="14" fill="rgba(43,29,26,0.8)" stroke="rgba(232,154,127,0.9)" strokeWidth="1.5" />
                                <text x="12" y="16" textAnchor="middle" fill="#e89a7f" fontSize="10" fontFamily="monospace" fontWeight="bold">
                                    45° →
                                </text>
                            </g>
                        )}
                    </svg>

                    {/* Central Animated Countdown Timer in SHYNNE Brand Warmth */}
                    {countdown !== null && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center animate-scale-up">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[var(--color-espresso)]/95 backdrop-blur-md border-2 border-[var(--color-peach)] flex items-center justify-center shadow-[0_0_30px_rgba(232,154,127,0.45)]">
                                <span className="text-4xl sm:text-5xl font-mono font-bold text-[var(--color-peach)] animate-pulse">
                                    {countdown}
                                </span>
                            </div>
                            <span className="text-xs font-mono uppercase tracking-widest text-[var(--color-peach-soft)] mt-2 bg-[var(--color-espresso)]/90 px-3.5 py-1 rounded-full border border-[var(--color-peach)]/30">
                                Hold Still...
                            </span>
                        </div>
                    )}

                    {/* Guidance prompt pill below contour */}
                    {countdown === null && (
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-[var(--color-espresso)]/90 backdrop-blur-md px-3.5 py-1.5 rounded-full text-[11px] font-mono text-[var(--color-peach-soft)] border border-[var(--color-peach)]/25 whitespace-nowrap shadow-md">
                            {currentAngle === 'front'
                                ? 'Align eyes & chin in the oval'
                                : currentAngle === 'left_45'
                                ? 'Turn head 45° to your left'
                                : 'Turn head 45° to your right'}
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom Status Pill */}
            <div className="w-full flex items-center justify-between pointer-events-auto bg-[var(--color-espresso)]/90 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-[var(--color-peach)]/20">
                <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-peach)] animate-pulse" />
                    <span className="text-xs font-mono text-white/90">
                        Live Mirror Camera View
                    </span>
                </div>
                <span className="text-[10px] font-mono text-[var(--color-peach)] uppercase tracking-wider">
                    {currentAngle === 'front' ? 'Angle 1 of 3 (Front)' : currentAngle === 'left_45' ? 'Angle 2 of 3 (Left)' : 'Angle 3 of 3 (Right)'}
                </span>
            </div>
        </div>
    );
}
