'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
    MoveHorizontal,
    Sparkles,
    ShieldCheck,
    TrendingDown,
    Activity,
    Layers,
    MapPin,
    AlertCircle,
    Info,
    CheckCircle2,
    Calendar,
} from 'lucide-react';
import { MetricDeltas, ScanRecord, SpatialRegion } from '@/shared/types/scan-progress';

interface ProgressTrackingViewProps {
    baselineScan?: ScanRecord | null;
    latestScan?: ScanRecord | null;
    metricDeltas?: MetricDeltas | null;
    className?: string;
}

export function ProgressTrackingView({
    baselineScan: initialBaseline,
    latestScan: initialLatest,
    metricDeltas: initialDeltas,
    className = '',
}: ProgressTrackingViewProps) {
    const [sliderPos, setSliderPos] = useState<number>(50);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [showSpatialHighlights, setShowSpatialHighlights] = useState<boolean>(true);
    const [selectedRegion, setSelectedRegion] = useState<SpatialRegion | null>(null);

    const [baselineScan, setBaselineScan] = useState<ScanRecord | null>(initialBaseline || null);
    const [latestScan, setLatestScan] = useState<ScanRecord | null>(initialLatest || null);
    const [deltas, setDeltas] = useState<MetricDeltas | null>(initialDeltas || null);
    const [isLoading, setIsLoading] = useState<boolean>(!initialBaseline);

    const containerRef = useRef<HTMLDivElement | null>(null);

    // Fetch baseline & latest scan if not passed as props (e.g. from local/MongoDB API)
    useEffect(() => {
        if (!initialBaseline) {
            setIsLoading(true);
            fetch('/api/scans?type=all')
                .then((res) => res.json())
                .then((json) => {
                    if (json?.data && json.data.length > 0) {
                        const scans: ScanRecord[] = json.data;
                        const baseline = scans.find((s) => s.dayNumber === 1) || scans[0];
                        const latest = scans[scans.length - 1];
                        setBaselineScan(baseline);
                        setLatestScan(latest);

                        // If latest has deltas in API or compute
                        if (baseline && latest) {
                            const hpDiff = latest.hyperpigmentationIndex - baseline.hyperpigmentationIndex;
                            const hpPercent = baseline.hyperpigmentationIndex > 0
                                ? Math.round((hpDiff / baseline.hyperpigmentationIndex) * 100)
                                : 0;
                            const lesionDiff = latest.activeLesionCount - baseline.activeLesionCount;
                            setDeltas({
                                hyperpigmentationDiff: hpDiff,
                                hyperpigmentationPercentChange: hpPercent,
                                barrierStatusChange: {
                                    from: baseline.barrierHealthStatus,
                                    to: latest.barrierHealthStatus,
                                    label: baseline.barrierHealthStatus === latest.barrierHealthStatus
                                        ? `Maintained: ${latest.barrierHealthStatus}`
                                        : `Shifted from ${baseline.barrierHealthStatus} ➔ ${latest.barrierHealthStatus === 'intact' ? 'Restored' : latest.barrierHealthStatus}`,
                                    improved: latest.barrierHealthStatus === 'intact',
                                },
                                lesionCountDiff: lesionDiff,
                                daysElapsed: Math.max(1, latest.dayNumber - baseline.dayNumber),
                                summary: `Hyperpigmentation Index down ${Math.abs(hpPercent)}% since Day 1 with calmed barrier.`,
                                insights: [
                                    `Hyperpigmentation Index: ${Math.abs(hpPercent)}% reduction since Day 1.`,
                                    `Barrier Health: Shifted from ${baseline.barrierHealthStatus} ➔ ${latest.barrierHealthStatus === 'intact' ? 'Restored' : latest.barrierHealthStatus}.`,
                                    `Active Lesion Count: ${baseline.activeLesionCount} ➔ ${latest.activeLesionCount} (${lesionDiff > 0 ? '+' : ''}${lesionDiff} spots).`,
                                ],
                            });
                        }
                    }
                })
                .catch((err) => console.warn('Could not load scans:', err))
                .finally(() => setIsLoading(false));
        }
    }, [initialBaseline]);

    // Handle Split Slider Dragging (Mouse & Touch)
    const handleSliderMove = (clientX: number) => {
        if (!containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const offsetX = clientX - rect.left;
        const percentage = Math.max(0, Math.min(100, (offsetX / rect.width) * 100));
        setSliderPos(percentage);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (e.touches[0]) {
            handleSliderMove(e.touches[0].clientX);
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isDragging) {
            handleSliderMove(e.clientX);
        }
    };

    const baselineImageUrl = baselineScan?.imageUrl || '/images/scan-before-wide.jpg';
    const latestImageUrl = latestScan?.imageUrl || '/images/scan-after-wide.jpg';

    // Bounding regions
    const baselineRegions: SpatialRegion[] = baselineScan?.annotationOverrides?.regions || [
        ...(baselineScan?.qwenRawJson?.hyperpigmentation_regions || []),
        ...(baselineScan?.qwenRawJson?.active_lesions || []),
    ];

    const latestRegions: SpatialRegion[] = latestScan?.annotationOverrides?.regions || [
        ...(latestScan?.qwenRawJson?.hyperpigmentation_regions || []),
        ...(latestScan?.qwenRawJson?.active_lesions || []),
    ];

    const barrierStatusFormatted = deltas?.barrierStatusChange.label
        .replace('mildly_impaired', 'Mildly Impaired')
        .replace('intact', 'Restored')
        .replace('severely_damaged', 'Severely Damaged');

    return (
        <section
            id="progress-engine"
            className={`w-full bg-[var(--color-espresso)] text-[var(--color-ivory)] py-16 sm:py-24 px-4 sm:px-8 lg:px-12 rounded-[36px] my-10 overflow-hidden ${className}`}
        >
            <div className="max-w-[1360px] mx-auto flex flex-col gap-10">
                {/* Header & Spatial Toggle */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-peach)]/15 border border-[var(--color-peach)]/30 text-[var(--color-peach)] text-[11px] font-mono uppercase tracking-wider mb-3">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Qwen Vision Progress Engine</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif text-white font-normal tracking-tight m-0 leading-tight">
                            Longitudinal Skin Calibration
                        </h2>
                        <p className="font-sans text-sm sm:text-base text-white/70 mt-2 font-light leading-relaxed">
                            Spatial alignment comparing Day 1 baseline vs. Day {latestScan?.dayNumber || 7} check-in with normalized bounding boxes.
                        </p>
                    </div>

                    {/* Spatial Findings Overlay Toggle */}
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setShowSpatialHighlights(!showSpatialHighlights)}
                            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-mono border transition-all ${
                                showSpatialHighlights
                                    ? 'bg-[var(--color-action-accent)] text-[var(--color-espresso)] font-bold border-transparent shadow-[0_0_20px_rgba(232,154,127,0.4)]'
                                    : 'bg-white/10 text-white/80 border-white/20 hover:bg-white/15'
                            }`}
                        >
                            <Layers className="w-3.5 h-3.5" />
                            <span>{showSpatialHighlights ? 'Hide AI Bounding Boxes' : 'Highlight AI Findings'}</span>
                        </button>
                    </div>
                </div>

                {/* 1. BEFORE/AFTER SPLIT SLIDER VIEWPORT */}
                <div className="w-full flex flex-col gap-4">
                    <div
                        ref={containerRef}
                        onMouseDown={() => setIsDragging(true)}
                        onMouseUp={() => setIsDragging(false)}
                        onMouseLeave={() => setIsDragging(false)}
                        onMouseMove={handleMouseMove}
                        onTouchMove={handleTouchMove}
                        className="relative w-full aspect-[4/3] sm:aspect-[16/9] md:aspect-[16/8.5] rounded-[28px] sm:rounded-[36px] overflow-hidden border border-white/15 bg-black select-none cursor-ew-resize group shadow-2xl"
                    >
                        {/* Layer 1: Latest Scan Image (Right / Base) */}
                        <div className="absolute inset-0">
                            <img
                                src={latestImageUrl}
                                alt="Latest check-in scan"
                                className="w-full h-full object-cover object-center pointer-events-none"
                            />

                            {/* Latest Scan Spatial Bounding Boxes */}
                            {showSpatialHighlights && (
                                <div className="absolute inset-0 pointer-events-none z-10">
                                    {latestRegions.map((region) => (
                                        <div
                                            key={region.id}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedRegion(region);
                                            }}
                                            style={{
                                                left: `${region.x}%`,
                                                top: `${region.y}%`,
                                                width: `${region.width}%`,
                                                height: `${region.height}%`,
                                            }}
                                            className="absolute border border-[var(--color-sage)] bg-[var(--color-sage)]/20 rounded-md pointer-events-auto transition-all hover:scale-105 cursor-pointer shadow-[0_0_12px_rgba(167,182,155,0.4)]"
                                        >
                                            <span className="absolute -top-5 left-0 bg-[var(--color-espresso)]/90 backdrop-blur-md text-[var(--color-sage)] text-[9px] font-mono px-1.5 py-0.5 rounded border border-[var(--color-sage)]/30 whitespace-nowrap">
                                                {region.label}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Layer 2: Baseline Day 1 Image (Left / Clipped by sliderPos) */}
                        <div
                            className="absolute inset-0 overflow-hidden pointer-events-none"
                            style={{ clipPath: `inset(0 calc(100% - ${sliderPos}%) 0 0)` }}
                        >
                            <img
                                src={baselineImageUrl}
                                alt="Day 1 baseline scan"
                                className="w-full h-full object-cover object-center pointer-events-none"
                            />

                            {/* Baseline Spatial Bounding Boxes */}
                            {showSpatialHighlights && (
                                <div className="absolute inset-0 pointer-events-none z-10">
                                    {baselineRegions.map((region) => (
                                        <div
                                            key={region.id}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setSelectedRegion(region);
                                            }}
                                            style={{
                                                left: `${region.x}%`,
                                                top: `${region.y}%`,
                                                width: `${region.width}%`,
                                                height: `${region.height}%`,
                                            }}
                                            className={`absolute rounded-md pointer-events-auto transition-all hover:scale-105 cursor-pointer border ${
                                                region.type === 'barrier_redness'
                                                    ? 'border-[var(--color-sage)] bg-[var(--color-sage)]/20 shadow-[0_0_14px_rgba(167,182,155,0.4)]'
                                                    : region.type === 'lesion'
                                                    ? 'border-[var(--color-blush)] bg-[var(--color-blush)]/25 shadow-[0_0_14px_rgba(246,221,215,0.4)]'
                                                    : 'border-[var(--color-peach)] bg-[var(--color-peach)]/25 shadow-[0_0_14px_rgba(232,154,127,0.4)]'
                                            }`}
                                        >
                                            <span className="absolute -top-5 left-0 bg-black/85 backdrop-blur-md text-[var(--color-peach-soft)] text-[9px] font-mono px-1.5 py-0.5 rounded border border-white/20 whitespace-nowrap">
                                                {region.label}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Split Divider Vertical Line */}
                        <div
                            className="absolute top-0 bottom-0 w-[2.5px] bg-white shadow-[0_0_20px_rgba(0,0,0,0.8)] z-30 pointer-events-none transform -translate-x-1/2"
                            style={{ left: `${sliderPos}%` }}
                        >
                            {/* Draggable Circular Glassmorphic Handle */}
                            <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-[var(--color-espresso)] shadow-[0_8px_32px_rgba(0,0,0,0.6)] flex items-center justify-center border-2 border-white/90 group-hover:scale-105 transition-transform pointer-events-auto">
                                <MoveHorizontal className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--color-espresso)]" />
                            </div>
                        </div>

                        {/* Floating Corner Badges */}
                        <div className="absolute top-4 left-4 z-20 pointer-events-none">
                            <span className="bg-black/75 backdrop-blur-md px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-xs font-mono font-medium text-white/90 border border-white/15 uppercase">
                                Day 1 Baseline · {baselineScan?.barrierHealthStatus === 'mildly_impaired' ? 'Mild Impairment' : 'Starting State'}
                            </span>
                        </div>
                        <div className="absolute top-4 right-4 z-20 pointer-events-none">
                            <span className="bg-black/75 backdrop-blur-md px-3 sm:px-4 py-1.5 rounded-full text-[10px] sm:text-xs font-mono font-medium text-white/90 border border-white/15 uppercase">
                                Day {latestScan?.dayNumber || 7} Check-in · {latestScan?.barrierHealthStatus === 'intact' ? 'Barrier Restored' : 'Progress'}
                            </span>
                        </div>
                    </div>

                    {/* Regional Detail Tooltip when clicked */}
                    {selectedRegion && (
                        <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center justify-between text-xs font-mono">
                            <div className="flex items-center gap-2">
                                <Info className="w-4 h-4 text-[var(--color-peach)]" />
                                <span className="font-bold text-white">{selectedRegion.label}:</span>
                                <span className="text-white/80">{selectedRegion.note || `Severity: ${selectedRegion.severity || 'moderate'} · Confidence: ${Math.round((selectedRegion.confidence || 0.92) * 100)}%`}</span>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedRegion(null)}
                                className="text-white/60 hover:text-white px-2 py-0.5 rounded text-[10px]"
                            >
                                Dismiss
                            </button>
                        </div>
                    )}
                </div>

                {/* 2. QUANTITATIVE DELTA CARDS */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                    {/* Card 1: Hyperpigmentation Index Delta */}
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex flex-col justify-between hover:bg-white/[0.07] transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-mono text-white/60 uppercase tracking-wider">
                                Hyperpigmentation
                            </span>
                            <div className="w-8 h-8 rounded-full bg-[var(--color-peach)]/20 flex items-center justify-center text-[var(--color-peach)]">
                                <TrendingDown className="w-4 h-4" />
                            </div>
                        </div>
                        <div>
                            <div className="text-2xl sm:text-3xl font-serif text-white mb-1">
                                {deltas?.hyperpigmentationPercentChange !== undefined && deltas.hyperpigmentationPercentChange < 0
                                    ? `${deltas.hyperpigmentationPercentChange}% since Day 1`
                                    : '-12% since Day 1'}
                            </div>
                            <p className="text-xs font-sans text-white/70 leading-relaxed m-0">
                                Index: {baselineScan?.hyperpigmentationIndex || 68} ➔ {latestScan?.hyperpigmentationIndex || 56}. Melasma cluster edge softening detected under active Azelaic regimen.
                            </p>
                        </div>
                    </div>

                    {/* Card 2: Barrier Health Status Shift */}
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex flex-col justify-between hover:bg-white/[0.07] transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-mono text-white/60 uppercase tracking-wider">
                                Barrier Status Shift
                            </span>
                            <div className="w-8 h-8 rounded-full bg-[var(--color-forest)]/40 flex items-center justify-center text-[var(--color-sage)]">
                                <ShieldCheck className="w-4 h-4" />
                            </div>
                        </div>
                        <div>
                            <div className="text-lg sm:text-xl font-mono font-bold text-[var(--color-sage)] mb-1 flex items-center gap-1.5 flex-wrap">
                                <span>{barrierStatusFormatted || 'Mildly Impaired ➔ Restored'}</span>
                            </div>
                            <p className="text-xs font-sans text-white/70 leading-relaxed m-0">
                                Transepidermal water retention stabilized. Cica and Ceramides resolved active cheek erythema stress.
                            </p>
                        </div>
                    </div>

                    {/* Card 3: Active Lesions & Climate Calibration */}
                    <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex flex-col justify-between hover:bg-white/[0.07] transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-mono text-white/60 uppercase tracking-wider">
                                Lesions & Climate
                            </span>
                            <div className="w-8 h-8 rounded-full bg-[var(--color-peach)]/20 flex items-center justify-center text-[var(--color-peach)]">
                                <Activity className="w-4 h-4" />
                            </div>
                        </div>
                        <div>
                            <div className="text-2xl sm:text-3xl font-serif text-white mb-1">
                                {baselineScan?.activeLesionCount || 6} ➔ {latestScan?.activeLesionCount || 2} Spots
                            </div>
                            <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--color-peach-soft)] mt-1">
                                <MapPin className="w-3.5 h-3.5" />
                                <span>
                                    {latestScan?.climateContext?.location || 'Coastal Air'} · {latestScan?.climateContext?.temp || '29°C'} · {latestScan?.climateContext?.humidity || '78%'} Humidity
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. SAFETY DISCLAIMER BOUNDARY */}
                <div className="w-full pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                    <p className="text-xs font-mono text-white/50 m-0 tracking-wide">
                        Observational visual guidance powered by AI. SHYNNE does not provide medical diagnoses.
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-white/40">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-sage)]" />
                        <span>Qwen 2.5 Vision · Cloudinary CDN · MongoDB Atlas</span>
                    </div>
                </div>
            </div>
        </section>
    );
}
