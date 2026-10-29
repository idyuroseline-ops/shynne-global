'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Sun, AlertCircle, ShieldCheck, Sliders, Eye, RefreshCw, Compass } from 'lucide-react';

export type ScanAngle = 'front' | 'left_45' | 'right_45';

interface GhostCameraOverlayProps {
    videoRef: React.RefObject<HTMLVideoElement | null>;
    baselineImageUrl?: string | null;
    currentAngle: ScanAngle;
    onAngleChange?: (angle: ScanAngle) => void;
    dayNumber?: number;
    className?: string;
    isActive: boolean;
}

export function GhostCameraOverlay({
    videoRef,
    baselineImageUrl,
    currentAngle,
    onAngleChange,
    dayNumber = 1,
    className = '',
    isActive,
}: GhostCameraOverlayProps) {
    // 1. Ghost Overlay Opacity: Defaults to 15% (0.15) as specified in requirements
    const [opacityPercent, setOpacityPercent] = useState<number>(15);
    const [showGhost, setShowGhost] = useState<boolean>(Boolean(baselineImageUrl && dayNumber > 1));

    // 2. Real-time Luminance State
    const [estimatedLux, setEstimatedLux] = useState<number>(540);
    const [lightingWarning, setLightingWarning] = useState<string | null>(null);
    const [isLightingOptimal, setIsLightingOptimal] = useState<boolean>(true);

    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    // Turn on ghost overlay automatically if Day 2+ and baseline exists
    useEffect(() => {
        if (baselineImageUrl && dayNumber > 1) {
            setShowGhost(true);
        }
    }, [baselineImageUrl, dayNumber]);

    // Real-time WebRTC stream luminance calculation
    useEffect(() => {
        if (!isActive) return;

        let animationFrameId: number;
        let lastSampleTime = 0;

        const sampleLuminance = (timestamp: number) => {
            // Sample at ~8 fps to keep mobile and desktop performance featherlight
            if (timestamp - lastSampleTime > 120 && videoRef.current) {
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

                        // Standard ITU-R BT.709 perceived luminance formula
                        for (let i = 0; i < data.length; i += 4) {
                            const r = data[i];
                            const g = data[i + 1];
                            const b = data[i + 2];
                            const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
                            totalLuminance += lum;
                        }

                        const avgLum = totalLuminance / pixelCount;
                        // Map 0-255 scale to estimated real-world room lux (0 - 900 Lux)
                        const calculatedLux = Math.round((avgLum / 255) * 850);
                        setEstimatedLux(calculatedLux);

                        // Threshold check: Under 300 lux or over-exposed (> 780 lux)
                        if (calculatedLux < 300) {
                            setLightingWarning('Adjust lighting for optimal Qwen vision analysis (Too dim · < 300 Lux)');
                            setIsLightingOptimal(false);
                        } else if (calculatedLux > 780) {
                            setLightingWarning('Adjust lighting for optimal Qwen vision analysis (Over-exposed glare)');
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

    return (
        <div className={`absolute inset-0 pointer-events-none z-20 flex flex-col justify-between p-3 sm:p-4 select-none ${className}`}>
            {/* Top Bar: Ambient Lighting Banner & Lux Indicator */}
            <div className="w-full flex flex-col items-center gap-2 pointer-events-auto">
                {/* 1. Real-time Luminance Warning Banner (< 300 lux or over-exposed) */}
                {lightingWarning && (
                    <div className="w-full max-w-md bg-[var(--color-espresso)]/90 backdrop-blur-md text-[#f8cdbb] border border-[var(--color-peach)]/40 rounded-full px-4 py-1.5 flex items-center justify-between shadow-lg text-[11px] sm:text-xs font-mono animate-bounce-subtle">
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
                    <div className="inline-flex items-center gap-1 bg-black/60 backdrop-blur-md p-1 rounded-full border border-white/15">
                        <button
                            type="button"
                            onClick={() => onAngleChange?.('front')}
                            className={`px-3 py-1 rounded-full text-[10px] sm:text-[11px] font-mono transition-all ${
                                currentAngle === 'front'
                                    ? 'bg-[var(--color-action-accent)] text-[var(--color-espresso)] font-bold shadow-sm'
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
                                    ? 'bg-[var(--color-action-accent)] text-[var(--color-espresso)] font-bold shadow-sm'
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
                                    ? 'bg-[var(--color-action-accent)] text-[var(--color-espresso)] font-bold shadow-sm'
                                    : 'text-white/75 hover:text-white'
                            }`}
                        >
                            Right 45°
                        </button>
                    </div>

                    {/* Real-time Lux Monitor Badge */}
                    <div
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono backdrop-blur-md border ${
                            isLightingOptimal
                                ? 'bg-black/50 border-emerald-500/40 text-emerald-300'
                                : 'bg-black/70 border-[var(--color-peach)] text-[var(--color-peach-soft)]'
                        }`}
                    >
                        <Sun className={`w-3 h-3 ${isLightingOptimal ? 'text-emerald-400' : 'text-[var(--color-peach)] animate-pulse'}`} />
                        <span>{estimatedLux} LUX</span>
                        {isLightingOptimal && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                    </div>
                </div>
            </div>

            {/* Center Area: Ghost Overlay Baseline & Alignment Silhouette Mask */}
            <div className="relative flex-1 flex items-center justify-center pointer-events-none">
                {/* 2. 15% Opacity Ghost Overlay Baseline Image (Day 2+ Check-in) */}
                {showGhost && baselineImageUrl && (
                    <div
                        className="absolute inset-0 flex items-center justify-center overflow-hidden transition-opacity duration-300 pointer-events-none"
                        style={{ opacity: opacityPercent / 100 }}
                    >
                        <img
                            src={baselineImageUrl}
                            alt="Day 1 Baseline Alignment Ghost"
                            className="w-full h-full object-cover -scale-x-100 filter contrast-125 brightness-110"
                        />
                        {/* Overlay Tag Indicator */}
                        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md text-white/90 text-[9px] font-mono px-2 py-0.5 rounded-full border border-white/20">
                            Day 1 Ghost Overlay ({opacityPercent}%)
                        </div>
                    </div>
                )}

                {/* 3. Pose-specific SVG Alignment Contour Guides */}
                <div className="relative w-[70%] sm:w-[62%] h-[82%] max-w-[340px] pointer-events-none flex items-center justify-center">
                    <svg
                        viewBox="0 0 240 320"
                        className="w-full h-full drop-shadow-[0_0_12px_rgba(232,154,127,0.35)] transition-all duration-500"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        {/* Face Oval Silhouette */}
                        <ellipse
                            cx="120"
                            cy="155"
                            rx={currentAngle === 'front' ? '76' : '68'}
                            ry="105"
                            stroke="rgba(255, 255, 255, 0.65)"
                            strokeWidth="1.5"
                            strokeDasharray="6 4"
                        />

                        {/* Eyeline guide */}
                        <line
                            x1={currentAngle === 'front' ? '50' : currentAngle === 'left_45' ? '40' : '65'}
                            y1="135"
                            x2={currentAngle === 'front' ? '190' : currentAngle === 'left_45' ? '175' : '200'}
                            y2="135"
                            stroke="rgba(232, 154, 127, 0.75)"
                            strokeWidth="1"
                            strokeDasharray="3 3"
                        />

                        {/* Nose bridge center alignment */}
                        <line
                            x1={currentAngle === 'front' ? '120' : currentAngle === 'left_45' ? '100' : '140'}
                            y1="115"
                            x2={currentAngle === 'front' ? '120' : currentAngle === 'left_45' ? '96' : '144'}
                            y2="175"
                            stroke="rgba(232, 154, 127, 0.85)"
                            strokeWidth="1.5"
                        />

                        {/* Chin baseline notch */}
                        <path
                            d={
                                currentAngle === 'front'
                                    ? 'M 100 255 Q 120 262 140 255'
                                    : currentAngle === 'left_45'
                                    ? 'M 90 252 Q 108 260 128 253'
                                    : 'M 112 253 Q 132 260 150 252'
                            }
                            stroke="rgba(255, 255, 255, 0.9)"
                            strokeWidth="2"
                        />

                        {/* Angle Direction Compass Marker */}
                        {currentAngle === 'left_45' && (
                            <g transform="translate(42, 60)">
                                <circle cx="12" cy="12" r="14" fill="rgba(0,0,0,0.5)" stroke="rgba(232,154,127,0.8)" />
                                <text x="12" y="16" textAnchor="middle" fill="#e89a7f" fontSize="10" fontFamily="monospace" fontWeight="bold">
                                    ← 45°
                                </text>
                            </g>
                        )}
                        {currentAngle === 'right_45' && (
                            <g transform="translate(172, 60)">
                                <circle cx="12" cy="12" r="14" fill="rgba(0,0,0,0.5)" stroke="rgba(232,154,127,0.8)" />
                                <text x="12" y="16" textAnchor="middle" fill="#e89a7f" fontSize="10" fontFamily="monospace" fontWeight="bold">
                                    45° →
                                </text>
                            </g>
                        )}
                    </svg>

                    {/* Center guidance text */}
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-mono text-white/90 border border-white/10 whitespace-nowrap">
                        {currentAngle === 'front'
                            ? 'Align eyes & chin to guide'
                            : currentAngle === 'left_45'
                            ? 'Turn head 45° to your left'
                            : 'Turn head 45° to your right'}
                    </div>
                </div>
            </div>

            {/* Bottom Controls: Ghost Opacity Slider (Default 15%) & Day Info */}
            <div className="w-full flex items-center justify-between gap-3 pointer-events-auto bg-black/75 backdrop-blur-md px-3 sm:px-4 py-2 rounded-2xl border border-white/15">
                <div className="flex items-center gap-2">
                    <span className="text-[10px] sm:text-[11px] font-mono text-white/80">
                        {dayNumber > 1 ? `Day ${dayNumber} Check-in` : 'Day 1 Baseline Scan'}
                    </span>
                    {baselineImageUrl && (
                        <button
                            type="button"
                            onClick={() => setShowGhost(!showGhost)}
                            className={`px-2 py-0.5 rounded text-[9px] font-mono border transition-all ${
                                showGhost
                                    ? 'bg-[var(--color-peach)]/20 border-[var(--color-peach)] text-[var(--color-peach)]'
                                    : 'bg-white/10 border-white/20 text-white/60'
                            }`}
                        >
                            {showGhost ? 'Ghost On' : 'Ghost Off'}
                        </button>
                    )}
                </div>

                {/* Opacity Slider: Default 15% */}
                {baselineImageUrl && showGhost && (
                    <div className="flex items-center gap-2 max-w-[200px] flex-1 justify-end">
                        <Sliders className="w-3.5 h-3.5 text-white/70" />
                        <span className="text-[10px] font-mono text-white/70 w-8 text-right">{opacityPercent}%</span>
                        <input
                            type="range"
                            min="0"
                            max="80"
                            value={opacityPercent}
                            onChange={(e) => setOpacityPercent(Number(e.target.value))}
                            className="w-20 sm:w-28 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[var(--color-action-accent)]"
                            aria-label="Ghost overlay opacity slider"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
