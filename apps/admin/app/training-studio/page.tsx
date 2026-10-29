'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
    ShieldCheck,
    CheckCircle2,
    XCircle,
    Download,
    Sliders,
    Layers,
    Tag,
    Trash2,
    Plus,
    RefreshCw,
    AlertTriangle,
    Eye,
    ArrowLeft,
    Check,
    Info,
    Sparkles,
    UserCircle,
    ChevronDown,
    Filter,
} from 'lucide-react';
import { BarrierHealthStatus, ScanRecord, SpatialRegion, TrainerProfile } from '@shynne/types';

export default function AdminTrainingStudioPage() {
    const [scans, setScans] = useState<ScanRecord[]>([]);
    const [selectedScanId, setSelectedScanId] = useState<string>('');
    const [filter, setFilter] = useState<'all' | 'verified' | 'pending'>('all');
    const [cohortFilter, setCohortFilter] = useState<string>('all');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);

    // Trainer state
    const [trainers, setTrainers] = useState<TrainerProfile[]>([]);
    const [activeTrainer, setActiveTrainer] = useState<TrainerProfile | null>(null);
    const [trainerDropdownOpen, setTrainerDropdownOpen] = useState(false);

    // Selected scan editing state
    const [currentScan, setCurrentScan] = useState<ScanRecord | null>(null);
    const [regions, setRegions] = useState<SpatialRegion[]>([]);
    const [barrierStatus, setBarrierStatus] = useState<BarrierHealthStatus>('mildly_impaired');
    const [hyperpigmentationIndex, setHyperpigmentationIndex] = useState<number>(50);
    const [lesionCount, setLesionCount] = useState<number>(0);
    const [ingredients, setIngredients] = useState<string[]>([]);
    const [newIngredient, setNewIngredient] = useState<string>('');
    const [isVerified, setIsVerified] = useState<boolean>(false);
    const [reviewerNotes, setReviewerNotes] = useState<string>('');

    // Drawing / Canvas state
    const [isDrawing, setIsDrawing] = useState<boolean>(false);
    const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
    const [tempBox, setTempBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
    const [newRegionType, setNewRegionType] = useState<'hyperpigmentation' | 'lesion' | 'barrier_redness'>('hyperpigmentation');
    const [newRegionLabel, setNewRegionLabel] = useState<string>('Melasma Patch');

    const imageContainerRef = useRef<HTMLDivElement | null>(null);

    // Fetch all scans from database
    const loadScans = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/scans?type=all');
            const json = await res.json();
            if (json?.data && json.data.length > 0) {
                setScans(json.data);
                if (!selectedScanId) {
                    setSelectedScanId(json.data[0]._id);
                }
            }
        } catch (err) {
            console.error('Failed to load scans:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Fetch all trainer profiles
    const loadTrainers = async () => {
        try {
            const res = await fetch('/api/trainers');
            const json = await res.json();
            if (json?.data?.length > 0) {
                setTrainers(json.data);
                // Auto-select first trainer if none active
                if (!activeTrainer) setActiveTrainer(json.data[0]);
            }
        } catch (err) {
            console.error('Failed to load trainers:', err);
        }
    };

    useEffect(() => {
        loadScans();
        loadTrainers();
    }, []);

    // Sync editor state when selected scan changes
    useEffect(() => {
        if (!selectedScanId && scans.length > 0) {
            setSelectedScanId(scans[0]._id);
        }
        const scan = scans.find((s) => s._id === selectedScanId);
        if (scan) {
            setCurrentScan(scan);
            const initialRegions = scan.annotationOverrides?.regions || [
                ...(scan.qwenRawJson?.hyperpigmentation_regions || []),
                ...(scan.qwenRawJson?.active_lesions || []),
            ];
            setRegions(initialRegions);
            setBarrierStatus(scan.annotationOverrides?.barrier_health_status || scan.barrierHealthStatus);
            setHyperpigmentationIndex(scan.annotationOverrides?.hyperpigmentation_index ?? scan.hyperpigmentationIndex);
            setLesionCount(scan.annotationOverrides?.active_lesion_count ?? scan.activeLesionCount);
            setIngredients(scan.annotationOverrides?.recommended_ingredients || scan.recommendedIngredients || []);
            setIsVerified(scan.humanVerified);
            setReviewerNotes(scan.annotationOverrides?.reviewer_notes || '');
        }
    }, [selectedScanId, scans]);

    // Handle Box Drawing
    const handleMouseDown = (e: React.MouseEvent) => {
        if (!imageContainerRef.current) return;
        const rect = imageContainerRef.current.getBoundingClientRect();
        const startX = ((e.clientX - rect.left) / rect.width) * 100;
        const startY = ((e.clientY - rect.top) / rect.height) * 100;

        setIsDrawing(true);
        setDrawStart({ x: startX, y: startY });
        setTempBox({ x: startX, y: startY, width: 0, height: 0 });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDrawing || !drawStart || !imageContainerRef.current) return;
        const rect = imageContainerRef.current.getBoundingClientRect();
        const currentX = ((e.clientX - rect.left) / rect.width) * 100;
        const currentY = ((e.clientY - rect.top) / rect.height) * 100;

        const x = Math.min(drawStart.x, currentX);
        const y = Math.min(drawStart.y, currentY);
        const width = Math.abs(currentX - drawStart.x);
        const height = Math.abs(currentY - drawStart.y);

        setTempBox({ x, y, width, height });
    };

    const handleMouseUp = () => {
        if (isDrawing && tempBox && tempBox.width > 2 && tempBox.height > 2) {
            const newReg: SpatialRegion = {
                id: `anno_${Date.now()}`,
                label: newRegionLabel || 'Annotated Region',
                type: newRegionType,
                x: Math.round(tempBox.x),
                y: Math.round(tempBox.y),
                width: Math.round(tempBox.width),
                height: Math.round(tempBox.height),
                severity: 'moderate',
                confidence: 1.0,
            };
            setRegions((prev) => [...prev, newReg]);
        }
        setIsDrawing(false);
        setDrawStart(null);
        setTempBox(null);
    };

    const deleteRegion = (id: string) => {
        setRegions((prev) => prev.filter((r) => r.id !== id));
    };

    const handleAddIngredient = () => {
        if (newIngredient.trim() && !ingredients.includes(newIngredient.trim())) {
            setIngredients([...ingredients, newIngredient.trim()]);
            setNewIngredient('');
        }
    };

    const handleRemoveIngredient = (ing: string) => {
        setIngredients(ingredients.filter((i) => i !== ing));
    };

    // Save human verification and annotation overrides — attributes active trainer
    const handleSaveVerification = async () => {
        if (!selectedScanId) return;
        setIsSaving(true);
        setStatusMessage(null);

        try {
            const res = await fetch(`/api/scans/${selectedScanId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    humanVerified: isVerified,
                    verifiedBy: activeTrainer ? `${activeTrainer.name} (${activeTrainer.role})` : 'SHYNNE Clinician Admin',
                    assignedTrainerId: activeTrainer?.id,
                    cohortTag: activeTrainer?.cohortTags?.[0],
                    annotationOverrides: {
                        barrier_health_status: barrierStatus,
                        hyperpigmentation_index: hyperpigmentationIndex,
                        active_lesion_count: lesionCount,
                        regions: regions,
                        recommended_ingredients: ingredients,
                        reviewer_notes: reviewerNotes,
                    },
                }),
            });

            if (res.ok) {
                setStatusMessage('Saved ground-truth annotation to database!');
                // Refresh list
                await loadScans();
            } else {
                setStatusMessage('Error saving annotation.');
            }
        } catch (err) {
            setStatusMessage('Failed to save annotation.');
        } finally {
            setIsSaving(false);
            setTimeout(() => setStatusMessage(null), 3000);
        }
    };

    // Export dataset in COCO or YOLO format
    const handleExportDataset = (format: 'coco' | 'yolo') => {
        window.open(`/api/dataset-export?format=${format}&verifiedOnly=false`, '_blank');
    };

    const filteredScans = scans.filter((s) => {
        const passesVerification =
            filter === 'verified' ? s.humanVerified :
            filter === 'pending'  ? !s.humanVerified :
            true;
        const passesCohort =
            cohortFilter === 'all' ? true : s.cohortTag === cohortFilter;
        return passesVerification && passesCohort;
    });

    // Collect all unique cohort tags from loaded scans
    const allCohortTags = Array.from(new Set(scans.map((s) => s.cohortTag).filter(Boolean))) as string[];

    return (
        <div className="min-h-screen bg-[#181312] text-[#f8f1e8] font-sans selection:bg-[var(--color-peach)] selection:text-[#181312]">
            {/* Top Navigation Bar */}
            <header className="border-b border-white/10 bg-[#231a18] px-6 py-4 flex flex-col md:flex-row items-center justify-between gap-4 sticky top-0 z-40">
                <div className="flex items-center gap-3">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-1.5 text-xs font-mono text-white/60 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back to SHYNNE</span>
                    </Link>
                    <span className="text-white/20">/</span>
                    <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-[var(--color-peach)]" />
                        <h1 className="text-base font-serif text-white tracking-wide m-0">
                            AI Training Studio
                        </h1>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--color-peach)]/20 text-[var(--color-peach)] border border-[var(--color-peach)]/30">
                            Ground-Truth Validation
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 flex-wrap justify-end">
                    {/* ── Trainer Switcher ── */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setTrainerDropdownOpen((o) => !o)}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-mono transition-all"
                        >
                            {activeTrainer ? (
                                <>
                                    <span className={`w-5 h-5 rounded-full ${activeTrainer.color} flex items-center justify-center text-[9px] font-bold text-white`}>
                                        {activeTrainer.initials}
                                    </span>
                                    <span>{activeTrainer.name}</span>
                                    <span className="text-white/40 text-[10px]">({activeTrainer.role})</span>
                                </>
                            ) : (
                                <>
                                    <UserCircle className="w-4 h-4 text-white/50" />
                                    <span className="text-white/60">Select Trainer</span>
                                </>
                            )}
                            <ChevronDown className="w-3 h-3 text-white/50" />
                        </button>

                        {trainerDropdownOpen && (
                            <div className="absolute right-0 top-full mt-1 w-64 bg-[#1e1614] border border-white/15 rounded-2xl shadow-2xl z-50 overflow-hidden">
                                <div className="px-3 py-2 border-b border-white/10 text-[10px] font-mono uppercase text-white/40 tracking-wider">
                                    Switch Active Trainer
                                </div>
                                {trainers.map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() => {
                                            setActiveTrainer(t);
                                            setTrainerDropdownOpen(false);
                                        }}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-white/5 transition-colors ${
                                            activeTrainer?.id === t.id ? 'bg-white/10' : ''
                                        }`}
                                    >
                                        <span className={`w-7 h-7 rounded-full ${t.color} flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0`}>
                                            {t.initials}
                                        </span>
                                        <div className="flex flex-col min-w-0">
                                            <span className="text-xs font-mono text-white">{t.name}</span>
                                            <span className="text-[10px] font-mono text-white/50 truncate">{t.role}</span>
                                        </div>
                                        {activeTrainer?.id === t.id && (
                                            <Check className="w-3.5 h-3.5 text-emerald-400 ml-auto flex-shrink-0" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Exporter Controls */}
                    <button
                        type="button"
                        onClick={() => handleExportDataset('coco')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-mono border border-white/15 transition-all shadow-sm"
                    >
                        <Download className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Export COCO JSON</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleExportDataset('yolo')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-mono border border-white/15 transition-all shadow-sm"
                    >
                        <Download className="w-3.5 h-3.5 text-amber-400" />
                        <span>Export YOLO Format</span>
                    </button>
                </div>
            </header>

            {/* Main Content Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-65px)]">
                {/* 1. LEFT SIDEBAR: Scan Queue */}
                <aside className="lg:col-span-3 border-r border-white/10 bg-[#1e1614] p-4 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-65px)]">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-mono uppercase tracking-wider text-white/60">
                            Scans Queue ({filteredScans.length})
                        </span>
                        <button
                            type="button"
                            onClick={loadScans}
                            className="p-1 rounded text-white/50 hover:text-white transition-colors"
                            title="Refresh scans"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Cohort filter dropdown */}
                    {allCohortTags.length > 0 && (
                        <div className="flex items-center gap-2">
                            <Filter className="w-3.5 h-3.5 text-white/40 flex-shrink-0" />
                            <select
                                value={cohortFilter}
                                onChange={(e) => setCohortFilter(e.target.value)}
                                className="flex-1 bg-black/40 border border-white/15 rounded-lg px-2 py-1 text-white/80 text-[11px] font-mono focus:outline-none focus:border-[var(--color-peach)]"
                            >
                                <option value="all">All Cohorts</option>
                                {allCohortTags.map((tag) => (
                                    <option key={tag} value={tag}>{tag}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Verification filter tabs */}
                    <div className="grid grid-cols-3 gap-1 bg-black/40 p-1 rounded-xl border border-white/10 text-[10px] font-mono">
                        <button
                            type="button"
                            onClick={() => setFilter('all')}
                            className={`py-1 rounded-lg transition-all ${
                                filter === 'all' ? 'bg-[var(--color-peach)] text-[#181312] font-bold' : 'text-white/60'
                            }`}
                        >
                            All ({scans.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilter('verified')}
                            className={`py-1 rounded-lg transition-all ${
                                filter === 'verified' ? 'bg-emerald-500 text-black font-bold' : 'text-white/60'
                            }`}
                        >
                            Verified
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilter('pending')}
                            className={`py-1 rounded-lg transition-all ${
                                filter === 'pending' ? 'bg-amber-400 text-black font-bold' : 'text-white/60'
                            }`}
                        >
                            Pending
                        </button>
                    </div>

                    {/* Scan List */}
                    <div className="flex flex-col gap-2 mt-2">
                        {isLoading ? (
                            <div className="p-4 text-center text-xs font-mono text-white/50">Loading scans...</div>
                        ) : filteredScans.length === 0 ? (
                            <div className="p-4 text-center text-xs font-mono text-white/40">No scans matching filter.</div>
                        ) : (
                            filteredScans.map((scan) => (
                                <button
                                    key={scan._id}
                                    type="button"
                                    onClick={() => setSelectedScanId(scan._id)}
                                    className={`p-3 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                                        selectedScanId === scan._id
                                            ? 'bg-white/15 border-[var(--color-peach)] shadow-md'
                                            : 'bg-white/5 border-white/10 hover:bg-white/10'
                                    }`}
                                >
                                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-black flex-shrink-0 border border-white/15">
                                        <img
                                            src={scan.imageUrl}
                                            alt="Scan thumbnail"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-1">
                                            <span className="text-xs font-mono font-bold text-white truncate">
                                                Day {scan.dayNumber} Scan
                                            </span>
                                            {scan.humanVerified ? (
                                                <span className="w-2 h-2 rounded-full bg-emerald-400" title="Verified" />
                                            ) : (
                                                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" title="Pending" />
                                            )}
                                        </div>
                                        <p className="text-[11px] font-sans text-white/60 truncate m-0">
                                            HP Index: {scan.hyperpigmentationIndex} · Lesions: {scan.activeLesionCount}
                                        </p>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <span className="text-[9px] font-mono text-white/40">
                                                {new Date(scan.createdAt).toLocaleDateString()}
                                            </span>
                                            {scan.cohortTag && (
                                                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-[var(--color-peach)]/15 text-[var(--color-peach)] truncate max-w-[80px]">
                                                    {scan.cohortTag}
                                                </span>
                                            )}
                                            {scan.verifiedBy && (
                                                <span className="text-[9px] font-mono text-emerald-400/70 truncate max-w-[80px]" title={scan.verifiedBy}>
                                                    ✓ {scan.verifiedBy.split(' ')[0]} {scan.verifiedBy.split(' ')[1]}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))
                        )}
                    </div>
                </aside>

                {/* 2. CENTER: Interactive Annotation Canvas */}
                <main className="lg:col-span-6 p-4 sm:p-6 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-65px)]">
                    {currentScan ? (
                        <>
                            {/* Toolbar: Drawing Tools */}
                            <div className="flex items-center justify-between gap-3 bg-[#231a18] p-3 rounded-2xl border border-white/10 text-xs font-mono">
                                <div className="flex items-center gap-2">
                                    <span className="text-white/60">New Box:</span>
                                    <select
                                        value={newRegionType}
                                        onChange={(e) => setNewRegionType(e.target.value as any)}
                                        className="bg-black/50 border border-white/20 rounded-lg px-2 py-1 text-white text-xs font-mono"
                                    >
                                        <option value="hyperpigmentation">Hyperpigmentation</option>
                                        <option value="lesion">Active Lesion / Acne</option>
                                        <option value="barrier_redness">Barrier Redness</option>
                                    </select>
                                    <input
                                        type="text"
                                        value={newRegionLabel}
                                        onChange={(e) => setNewRegionLabel(e.target.value)}
                                        placeholder="Region label"
                                        className="bg-black/50 border border-white/20 rounded-lg px-2 py-1 text-white text-xs font-mono max-w-[140px]"
                                    />
                                </div>
                                <span className="text-[10px] text-white/50 hidden sm:inline">
                                    Click & drag on image to annotate
                                </span>
                            </div>

                            {/* Canvas Image Container */}
                            <div
                                ref={imageContainerRef}
                                onMouseDown={handleMouseDown}
                                onMouseMove={handleMouseMove}
                                onMouseUp={handleMouseUp}
                                className="relative w-full aspect-[4/3] sm:aspect-[1/1] rounded-3xl overflow-hidden bg-black border border-white/15 select-none cursor-crosshair shadow-2xl"
                            >
                                <img
                                    src={currentScan.imageUrl}
                                    alt="Face scan image"
                                    className="w-full h-full object-cover object-center pointer-events-none"
                                />

                                {/* Render Persistent Regions */}
                                {regions.map((region) => (
                                    <div
                                        key={region.id}
                                        style={{
                                            left: `${region.x}%`,
                                            top: `${region.y}%`,
                                            width: `${region.width}%`,
                                            height: `${region.height}%`,
                                        }}
                                        className={`absolute rounded pointer-events-auto group border-2 ${
                                            region.type === 'barrier_redness'
                                                ? 'border-red-400 bg-red-500/20'
                                                : region.type === 'lesion'
                                                ? 'border-[var(--color-peach)] bg-[var(--color-peach)]/25'
                                                : 'border-amber-400 bg-amber-500/20'
                                        }`}
                                    >
                                        <span className="absolute -top-5 left-0 bg-black/90 backdrop-blur-md text-[9px] font-mono px-1.5 py-0.5 rounded text-white flex items-center gap-1 border border-white/20 whitespace-nowrap">
                                            <span>{region.label}</span>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    deleteRegion(region.id);
                                                }}
                                                className="text-red-400 hover:text-red-300 ml-1 font-bold"
                                                title="Delete region"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    </div>
                                ))}

                                {/* Render Temp Dragging Box */}
                                {tempBox && (
                                    <div
                                        style={{
                                            left: `${tempBox.x}%`,
                                            top: `${tempBox.y}%`,
                                            width: `${tempBox.width}%`,
                                            height: `${tempBox.height}%`,
                                        }}
                                        className="absolute border-2 border-dashed border-white bg-white/20 rounded pointer-events-none"
                                    />
                                )}
                            </div>

                            {/* Active Annotation Summary */}
                            <div className="bg-[#231a18] p-4 rounded-2xl border border-white/10 flex flex-col gap-2">
                                <span className="text-xs font-mono uppercase text-white/60">
                                    Current Spatial Annotations ({regions.length})
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    {regions.map((r) => (
                                        <span
                                            key={r.id}
                                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-mono text-white/90 border border-white/15"
                                        >
                                            <span
                                                className={`w-2 h-2 rounded-full ${
                                                    r.type === 'barrier_redness'
                                                        ? 'bg-red-400'
                                                        : r.type === 'lesion'
                                                        ? 'bg-[var(--color-peach)]'
                                                        : 'bg-amber-400'
                                                }`}
                                            />
                                            <span>{r.label} ({r.width}×{r.height}%)</span>
                                            <button
                                                type="button"
                                                onClick={() => deleteRegion(r.id)}
                                                className="text-white/40 hover:text-white"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="h-full flex items-center justify-center text-white/40 font-mono text-xs">
                            Select a scan to begin annotation
                        </div>
                    )}
                </main>

                {/* 3. RIGHT INSPECTOR: Ground-Truth Validation Panel */}
                <aside className="lg:col-span-3 border-l border-white/10 bg-[#1e1614] p-5 flex flex-col gap-6 overflow-y-auto max-h-[calc(100vh-65px)]">
                    {currentScan ? (
                        <>
                            {/* Active Trainer Badge */}
                            {activeTrainer && (
                                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/30 border border-white/10">
                                    <span className={`w-6 h-6 rounded-full ${activeTrainer.color} flex items-center justify-center text-[9px] font-bold text-white flex-shrink-0`}>
                                        {activeTrainer.initials}
                                    </span>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-[10px] font-mono text-white/50 uppercase tracking-wider">Active Reviewer</span>
                                        <span className="text-xs font-mono text-white font-bold truncate">{activeTrainer.name}</span>
                                    </div>
                                </div>
                            )}

                            {/* Human Verification Toggle */}
                            <div className="p-4 rounded-2xl bg-black/40 border border-white/15 flex flex-col gap-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-mono uppercase tracking-wider text-white/70">
                                        Ground-Truth Status
                                    </span>
                                    {isVerified ? (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/40">
                                            <CheckCircle2 className="w-3 h-3" />
                                            <span>Verified</span>
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400 font-bold bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/40">
                                            <AlertTriangle className="w-3 h-3" />
                                            <span>Needs Review</span>
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setIsVerified(!isVerified)}
                                    className={`w-full py-2.5 rounded-xl font-mono text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 ${
                                        isVerified
                                            ? 'bg-emerald-500 text-black hover:bg-emerald-400'
                                            : 'bg-[var(--color-action-accent)] text-[#181312] hover:bg-white'
                                    }`}
                                >
                                    <ShieldCheck className="w-4 h-4" />
                                    <span>{isVerified ? 'Toggle Unverified' : 'Mark Human Verified'}</span>
                                </button>
                            </div>

                            {/* Barrier Health Status Correction */}
                            <div className="flex flex-col gap-2">
                                <label className="text-xs font-mono uppercase text-white/70">
                                    Barrier Health Classification
                                </label>
                                <select
                                    value={barrierStatus}
                                    onChange={(e) => setBarrierStatus(e.target.value as any)}
                                    className="bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono"
                                >
                                    <option value="intact">Intact / Restored</option>
                                    <option value="mildly_impaired">Mildly Impaired</option>
                                    <option value="severely_damaged">Severely Damaged</option>
                                </select>
                            </div>

                            {/* Hyperpigmentation Index Correction */}
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between text-xs font-mono">
                                    <span className="text-white/70">Hyperpigmentation Index</span>
                                    <span className="font-bold text-[var(--color-peach)]">{hyperpigmentationIndex} / 100</span>
                                </div>
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={hyperpigmentationIndex}
                                    onChange={(e) => setHyperpigmentationIndex(Number(e.target.value))}
                                    className="w-full accent-[var(--color-action-accent)]"
                                />
                            </div>

                            {/* Active Lesion Count Correction */}
                            <div className="flex flex-col gap-2">
                                <div className="flex items-center justify-between text-xs font-mono">
                                    <span className="text-white/70">Active Lesion Count</span>
                                    <span className="font-bold text-white">{lesionCount} spots</span>
                                </div>
                                <input
                                    type="number"
                                    min="0"
                                    max="50"
                                    value={lesionCount}
                                    onChange={(e) => setLesionCount(Number(e.target.value))}
                                    className="bg-black/60 border border-white/20 rounded-xl px-3 py-1.5 text-white text-xs font-mono"
                                />
                            </div>

                            {/* Ingredients Validator */}
                            <div className="flex flex-col gap-2">
                                <span className="text-xs font-mono uppercase text-white/70">
                                    Recommended Ingredients
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                    {ingredients.map((ing) => (
                                        <span
                                            key={ing}
                                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono text-white"
                                        >
                                            <span>{ing}</span>
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveIngredient(ing)}
                                                className="text-red-400 hover:text-red-300 ml-1"
                                                title="Flag/Remove ingredient"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>
                                <div className="flex items-center gap-1.5 mt-1">
                                    <input
                                        type="text"
                                        value={newIngredient}
                                        onChange={(e) => setNewIngredient(e.target.value)}
                                        placeholder="Add ingredient"
                                        className="flex-1 bg-black/60 border border-white/20 rounded-lg px-2 py-1 text-white text-xs font-mono"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddIngredient}
                                        className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Clinician Reviewer Notes */}
                            <div className="flex flex-col gap-2">
                                <span className="text-xs font-mono uppercase text-white/70">
                                    Clinical Notes
                                </span>
                                <textarea
                                    value={reviewerNotes}
                                    onChange={(e) => setReviewerNotes(e.target.value)}
                                    placeholder="Add ground-truth clinical observations..."
                                    rows={3}
                                    className="bg-black/60 border border-white/20 rounded-xl p-2.5 text-white text-xs font-mono resize-none"
                                />
                            </div>

                            {/* Save Button */}
                            <div className="pt-2">
                                <button
                                    type="button"
                                    onClick={handleSaveVerification}
                                    disabled={isSaving}
                                    className="w-full py-3 rounded-2xl bg-white text-[#181312] font-mono font-bold text-xs hover:bg-[var(--color-action-accent)] transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                                >
                                    {isSaving ? (
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <Check className="w-4 h-4 text-emerald-600" />
                                    )}
                                    <span>{isSaving ? 'Saving...' : 'Save to Ground-Truth DB'}</span>
                                </button>
                                {statusMessage && (
                                    <p className="text-[11px] font-mono text-emerald-400 text-center mt-2 m-0 animate-fade-in">
                                        {statusMessage}
                                    </p>
                                )}
                            </div>
                        </>
                    ) : null}
                </aside>
            </div>
        </div>
    );
}
