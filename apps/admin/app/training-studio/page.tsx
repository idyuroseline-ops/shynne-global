'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    CheckCircle2,
    Clock,
    Plus,
    Minus,
    Download,
    ChevronDown,
    Trash2,
    RefreshCw,
    ShieldCheck,
    Check,
    ExternalLink,
    Sparkles,
    Camera,
} from 'lucide-react';
import { QuickScanModal } from '../components/quick-scan-modal';
import {
    ScanRecord,
    SpatialRegion,
    BarrierHealthStatus,
    IngestedProductItem,
    TrainerProfile,
    IngredientCorrelation,
    correlateRegimenWithDeltas,
} from '@shynne/types';

function AdminTrainingStudioContent() {
    const searchParams = useSearchParams();
    const evaluatorParam = searchParams.get('evaluator');
    const cohortParam = searchParams.get('cohort');
    const scanIdParam = searchParams.get('scanId');

    const [scans, setScans] = useState<ScanRecord[]>([]);
    const [selectedScanId, setSelectedScanId] = useState<string>(scanIdParam || '');
    const [filter, setFilter] = useState<'all' | 'verified' | 'pending'>('all');
    const [cohortFilter, setCohortFilter] = useState<string>(cohortParam || '2026 · Batch 1');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
    const [isQuickScanOpen, setIsQuickScanOpen] = useState<boolean>(false);
    const [activeViewAngle, setActiveViewAngle] = useState<'front' | 'left' | 'right'>('front');
    const [statusMessage, setStatusMessage] = useState<string | null>(null);

    // Trainer state
    const [activeTrainerName, setActiveTrainerName] = useState('Dr. Rose');

    // Regimen & Products state
    const [availableProducts, setAvailableProducts] = useState<IngestedProductItem[]>([]);
    const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
    const [correlations, setCorrelations] = useState<IngredientCorrelation[]>([]);

    // Selected scan editing state
    const [currentScan, setCurrentScan] = useState<ScanRecord | null>(null);
    const [regions, setRegions] = useState<SpatialRegion[]>([]);
    const [barrierStatus, setBarrierStatus] = useState<BarrierHealthStatus>('mildly_impaired');
    const [hyperpigmentationIndex, setHyperpigmentationIndex] = useState<number>(58);
    const [lesionCount, setLesionCount] = useState<number>(4);
    const [ingredients, setIngredients] = useState<string[]>(['Azelaic Acid', 'Ceramide NP']);
    const [newIngredient, setNewIngredient] = useState<string>('');
    const [showAddIngredient, setShowAddIngredient] = useState<boolean>(false);
    const [isVerified, setIsVerified] = useState<boolean>(false);
    const [reviewerNotes, setReviewerNotes] = useState<string>(
        'Mild barrier impairment at cheeks. Four active lesions. Review tolerance at next check-in.'
    );

    // Drawing / Canvas state
    const [isDrawing, setIsDrawing] = useState<boolean>(false);
    const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
    const [tempBox, setTempBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
    const [activeBoxType, setActiveBoxType] = useState<'hyperpigmentation' | 'lesion' | 'barrier_redness'>('hyperpigmentation');

    const imageContainerRef = useRef<HTMLDivElement | null>(null);

    // Fetch all scans from database
    const loadScans = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/scans?type=all');
            const json = await res.json();
            if (json?.data && json.data.length > 0) {
                setScans(json.data);
                if (scanIdParam && json.data.some((s: any) => s._id === scanIdParam)) {
                    setSelectedScanId(scanIdParam);
                } else if (!selectedScanId) {
                    setSelectedScanId(json.data[0]._id);
                }
            }
        } catch (err) {
            console.error('Failed to load scans:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // Load available products from DB
    const loadProducts = async () => {
        try {
            const res = await fetch('/api/products');
            const json = await res.json();
            if (json?.data) {
                setAvailableProducts(json.data);
            }
        } catch (err) {
            console.error('Failed to load products:', err);
        }
    };

    useEffect(() => {
        loadScans();
        loadProducts();
    }, []);

    // Sync selected scan details to local inspector state
    useEffect(() => {
        const found = scans.find((s) => s._id === selectedScanId);
        if (found) {
            setCurrentScan(found);
            setActiveViewAngle('front');
            setIsVerified(found.humanVerified || false);

            const overrides = found.annotationOverrides;
            setBarrierStatus(overrides?.barrier_health_status || found.barrierHealthStatus || 'mildly_impaired');
            setHyperpigmentationIndex(overrides?.hyperpigmentation_index ?? found.hyperpigmentationIndex ?? 58);
            setLesionCount(overrides?.active_lesion_count ?? found.activeLesionCount ?? 4);

            const rawRegions = [
                ...(found.qwenRawJson?.hyperpigmentation_regions || []),
                ...(found.qwenRawJson?.active_lesions || []),
            ];

            if (overrides?.regions && overrides.regions.length > 0) {
                setRegions(overrides.regions);
            } else if (rawRegions.length > 0) {
                setRegions(rawRegions);
            } else {
                // Realistic benchmark regions as seen in screenshot
                setRegions([
                    {
                        id: 'anno_1',
                        label: 'HP · 01',
                        type: 'hyperpigmentation',
                        x: 25,
                        y: 45,
                        width: 10,
                        height: 10,
                        confidence: 0.96,
                    },
                    {
                        id: 'anno_2',
                        label: 'L · 02',
                        type: 'lesion',
                        x: 55,
                        y: 49,
                        width: 7,
                        height: 7,
                        confidence: 0.91,
                    },
                    {
                        id: 'anno_3',
                        label: 'B · 03',
                        type: 'barrier_redness',
                        x: 28,
                        y: 61,
                        width: 16,
                        height: 12,
                        confidence: 0.88,
                    },
                ]);
            }

            if (overrides?.recommended_ingredients) {
                setIngredients(overrides.recommended_ingredients);
            } else if (found.recommendedIngredients) {
                setIngredients(found.recommendedIngredients);
            }

            if (overrides?.reviewer_notes) {
                setReviewerNotes(overrides.reviewer_notes);
            }

            if (found.activeRegimen && found.activeRegimen.length > 0) {
                setSelectedProductIds(found.activeRegimen.map((p) => p.id));
            } else {
                // Preset default IDs if products exist
                setSelectedProductIds(availableProducts.slice(0, 2).map((p) => p.id));
            }
        }
    }, [selectedScanId, scans, availableProducts]);

    // Handle Box Drawing
    const handlePointerDown = (e: React.PointerEvent) => {
        if (!imageContainerRef.current) return;
        const rect = imageContainerRef.current.getBoundingClientRect();
        const startX = ((e.clientX - rect.left) / rect.width) * 100;
        const startY = ((e.clientY - rect.top) / rect.height) * 100;

        setIsDrawing(true);
        setDrawStart({ x: startX, y: startY });
        setTempBox({ x: startX, y: startY, width: 0, height: 0 });
    };

    const handlePointerMove = (e: React.PointerEvent) => {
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

    const handlePointerUp = () => {
        if (isDrawing && tempBox) {
            const isClick = tempBox.width <= 2 && tempBox.height <= 2;
            const width = isClick ? 10 : Math.round(tempBox.width);
            const height = isClick ? 10 : Math.round(tempBox.height);
            const x = isClick ? Math.max(0, Math.round(tempBox.x - 5)) : Math.round(tempBox.x);
            const y = isClick ? Math.max(0, Math.round(tempBox.y - 5)) : Math.round(tempBox.y);

            const count = regions.length + 1;
            const prefix = activeBoxType === 'hyperpigmentation' ? 'HP' : activeBoxType === 'lesion' ? 'L' : 'B';
            const label = `${prefix} · 0${count}`;

            const newReg: SpatialRegion = {
                id: `anno_${Date.now()}`,
                label,
                type: activeBoxType,
                x,
                y,
                width,
                height,
                confidence: 1.0,
            };
            setRegions((prev) => [...prev, newReg]);
        }
        setIsDrawing(false);
        setDrawStart(null);
        setTempBox(null);
    };

    const placeDefault10Box = () => {
        const count = regions.length + 1;
        const prefix = activeBoxType === 'hyperpigmentation' ? 'HP' : activeBoxType === 'lesion' ? 'L' : 'B';
        const label = `${prefix} · 0${count}`;
        const newReg: SpatialRegion = {
            id: `anno_${Date.now()}`,
            label,
            type: activeBoxType,
            x: 45,
            y: 45,
            width: 10,
            height: 10,
            confidence: 1.0,
        };
        setRegions((prev) => [...prev, newReg]);
    };

    const deleteRegion = (id: string) => {
        setRegions((prev) => prev.filter((r) => r.id !== id));
    };

    const handleAddIngredient = () => {
        if (newIngredient.trim() && !ingredients.includes(newIngredient.trim())) {
            setIngredients([...ingredients, newIngredient.trim()]);
            setNewIngredient('');
            setShowAddIngredient(false);
        }
    };

    const handleRemoveIngredient = (ing: string) => {
        setIngredients(ingredients.filter((i) => i !== ing));
    };

    // Save human verification and ground truth to database
    const handleSaveVerification = async () => {
        if (!selectedScanId) return;
        setIsSaving(true);
        setStatusMessage(null);

        try {
            const res = await fetch(`/api/scans/${selectedScanId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    humanVerified: true,
                    verifiedBy: `${activeTrainerName} (Authorized admin · Reviewer)`,
                    cohortTag: '2026 · Batch 1',
                    activeRegimen: availableProducts.filter((p) => selectedProductIds.includes(p.id)),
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
                setIsVerified(true);
                setStatusMessage('Saved to Ground-Truth DB');
                await loadScans();
            } else {
                setStatusMessage('Error saving annotation.');
            }
        } catch (err) {
            setStatusMessage('Failed to save annotation.');
        } finally {
            setIsSaving(false);
            setTimeout(() => setStatusMessage(null), 3500);
        }
    };

    // Run OpenRouter Qwen Vision model directly inside Training Studio
    const handleRunAIAnalysis = async () => {
        if (!selectedScanId || isVerified) return;
        setIsAnalyzing(true);
        setStatusMessage(null);

        try {
            const res = await fetch(`/api/scans/${selectedScanId}/analyze`, {
                method: 'POST',
            });
            const json = await res.json();

            if (res.ok && json?.data) {
                const updated: ScanRecord = json.data;
                setScans((prev) => prev.map((s) => (s._id === updated._id ? updated : s)));
                setCurrentScan(updated);
                setBarrierStatus(updated.barrierHealthStatus);
                setHyperpigmentationIndex(updated.hyperpigmentationIndex);
                setLesionCount(updated.activeLesionCount);
                setIngredients(updated.recommendedIngredients || []);
                const aiRegions = [
                    ...(updated.qwenRawJson?.hyperpigmentation_regions || []),
                    ...(updated.qwenRawJson?.active_lesions || []),
                ];
                if (aiRegions.length > 0) {
                    setRegions(aiRegions);
                }
                setStatusMessage(
                    json.aiSource === 'openrouter'
                        ? `Qwen Vision analysis updated (${json.model})`
                        : 'Clinical baseline analysis applied (fallback)'
                );
            } else {
                setStatusMessage(json?.error || 'AI analysis failed.');
            }
        } catch (err) {
            setStatusMessage('Failed to reach AI vision service.');
        } finally {
            setIsAnalyzing(false);
            setTimeout(() => setStatusMessage(null), 4000);
        }
    };

    const filteredScans = scans.filter((s) => {
        if (filter === 'verified') return s.humanVerified;
        if (filter === 'pending') return !s.humanVerified;
        return true;
    });

    return (
        <div className="p-6 md:p-8 max-w-[1600px] mx-auto flex flex-col gap-6 font-sans">
            {/* Header Area Matching Screenshot 1 & 2 */}
            <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                            SHYNNE / CLINICAL WORKSPACE
                        </span>
                        <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1C1614] m-0 tracking-tight">
                            Training studio
                        </h1>
                        <p className="text-xs text-[#7A6F68] m-0">
                            Longitudinal facial scans · Clinician annotation &amp; ground-truth calibration
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsQuickScanOpen(true)}
                        className="px-4 py-2.5 rounded-full bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                        <Camera className="w-3.5 h-3.5 text-[#E89A7F]" />
                        <span>+ Guided 3-Angle Scan</span>
                    </button>
                </div>

                {/* Scan Status Badges Bar */}
                {currentScan && (
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#4A403A] font-medium border border-[#E5DDD2]">
                            {currentScan.userId?.startsWith('P-') ? currentScan.userId : `P-024`} · Day {currentScan.dayNumber || 14}
                        </span>

                        {isVerified ? (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] font-medium flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                <span>Ground-Truth Verified</span>
                            </span>
                        ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-medium flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>Pending clinician review</span>
                            </span>
                        )}

                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#4A403A] border border-[#E5DDD2]">
                            Signed &amp; Consented
                        </span>

                        <span className="text-[11px] font-mono text-[#8A7F77]">
                            {isVerified ? 'Saved 02 Nov 2026 · 09:38' : 'Received 02 Nov 2026 · 09:12'}
                        </span>
                    </div>
                )}
            </div>

            {/* 3-Column Studio Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* 1. LEFT COLUMN: Reviewer Attribution & Scans Queue */}
                <aside className="lg:col-span-3 flex flex-col gap-4">
                    {/* Reviewer Box */}
                    <div className="p-4 rounded-2xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-2">
                        <span className="text-[9px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                            Reviewer
                        </span>
                        <span className="text-xs text-[#7A6F68]">Attributed to</span>
                        <div className="relative">
                            <select
                                value={activeTrainerName}
                                onChange={(e) => setActiveTrainerName(e.target.value)}
                                className="w-full bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3 py-1.5 text-xs font-bold text-[#1C1614] appearance-none focus:outline-none"
                            >
                                <option value="Dr. Rose">Dr. Rose ▾</option>
                                <option value="Sarah Chen">Sarah Chen ▾</option>
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-[#7A6F68] absolute right-3 top-2.5 pointer-events-none" />
                        </div>
                        <p className="text-[10px] text-[#8A7F77] m-0 leading-tight">
                            Switch reviewer: Sarah Chen <br />
                            Every save records attribution.
                        </p>
                    </div>

                    {/* Cohort Dropdown */}
                    <div className="flex flex-col gap-1">
                        <span className="text-xs text-[#7A6F68] font-medium">Cohort</span>
                        <div className="relative">
                            <select
                                value={cohortFilter}
                                onChange={(e) => setCohortFilter(e.target.value)}
                                className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-medium text-[#1C1614] appearance-none focus:outline-none"
                            >
                                <option value="2026 · Batch 1">2026 · Batch 1 ▾</option>
                                <option value="Cohort-2026-Batch-2">2026 · Batch 2 ▾</option>
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-[#7A6F68] absolute right-3 top-2.5 pointer-events-none" />
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="flex items-center gap-1.5 pt-1">
                        <button
                            type="button"
                            onClick={() => setFilter('all')}
                            className={`px-3 py-1 rounded-full text-xs font-mono transition-all ${
                                filter === 'all'
                                    ? 'bg-[#1C1614] text-white font-bold'
                                    : 'bg-white border border-[#E2D9CE] text-[#6A5F57] hover:bg-[#F2ECE4]'
                            }`}
                        >
                            All 60
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilter('verified')}
                            className={`px-3 py-1 rounded-full text-xs font-mono transition-all ${
                                filter === 'verified'
                                    ? 'bg-[#1C1614] text-white font-bold'
                                    : 'bg-white border border-[#E2D9CE] text-[#6A5F57] hover:bg-[#F2ECE4]'
                            }`}
                        >
                            Verified
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilter('pending')}
                            className={`px-3 py-1 rounded-full text-xs font-mono transition-all ${
                                filter === 'pending'
                                    ? 'bg-[#1C1614] text-white font-bold'
                                    : 'bg-white border border-[#E2D9CE] text-[#6A5F57] hover:bg-[#F2ECE4]'
                            }`}
                        >
                            Pending
                        </button>
                    </div>

                    {/* Scans Queue List */}
                    <div className="flex flex-col gap-2 max-h-[460px] overflow-y-auto pr-1">
                        {isLoading ? (
                            <div className="p-4 text-center text-xs font-mono text-[#8A7F77]">Loading scans queue...</div>
                        ) : filteredScans.length === 0 ? (
                            <div className="p-4 text-center text-xs font-mono text-[#8A7F77]">No scans matching filter.</div>
                        ) : (
                            filteredScans.map((scan, idx) => {
                                const isSelected = scan._id === selectedScanId;
                                const participantAlias = scan.userId?.startsWith('P-') ? scan.userId : `P-0${24 - idx}`;
                                return (
                                    <button
                                        key={scan._id}
                                        type="button"
                                        onClick={() => setSelectedScanId(scan._id)}
                                        className={`w-full p-3.5 rounded-2xl text-left border transition-all cursor-pointer ${
                                            isSelected
                                                ? 'bg-[#FBEAE3] border-[#F2D5CA] shadow-xs'
                                                : 'bg-white border-[#E8E2D9] hover:bg-[#FAF8F5]'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="font-mono text-xs font-bold text-[#1C1614]">{participantAlias}</span>
                                            {scan.humanVerified ? (
                                                <span className="w-2 h-2 rounded-full bg-[#3D6B42]" title="Verified" />
                                            ) : (
                                                <span className="w-2 h-2 rounded-full bg-[#D97352]" title="Pending" />
                                            )}
                                        </div>
                                        <div className="text-[11px] font-mono text-[#6A5F57] mt-0.5">
                                            Day {scan.dayNumber || 14} · {scan.dayNumber === 21 ? 'Yesterday' : '09:12'}
                                        </div>
                                        <div className="text-[10px] font-mono text-[#A6533D] mt-0.5">
                                            {scan.humanVerified ? 'Verified' : 'Pending review'}
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>

                    <div className="text-[10px] font-mono text-[#8A7F77] leading-tight">
                        Showing 5 / 18 pending <br />
                        Review order: oldest first
                    </div>

                    {/* Data Handling Card */}
                    <div className="p-3 rounded-xl bg-transparent flex flex-col gap-1 text-[10px] text-[#8A7F77] border-t border-[#E8E2D9] pt-3">
                        <span className="font-mono font-bold tracking-widest uppercase">Data Handling</span>
                        <span>Tokenized access</span>
                        <span>Restricted scan endpoints</span>
                        <span>Local JSON persistence</span>
                    </div>
                </aside>

                {/* 2. CENTER COLUMN: Interactive Annotation Canvas & Regions List */}
                <main className="lg:col-span-5 flex flex-col gap-4">
                    {/* Top Canvas Toolbar */}
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            {isVerified ? (
                                <>
                                    <span className="px-3 py-1.5 rounded-xl bg-[#1C1614] text-white text-xs font-mono font-medium">
                                        Locked annotations
                                    </span>
                                    <span className="px-3 py-1.5 rounded-xl bg-white border border-[#E2D9CE] text-[#6A5F57] text-xs font-mono font-medium">
                                        Read only
                                    </span>
                                </>
                            ) : (
                                <>
                                    <button
                                        type="button"
                                        onClick={placeDefault10Box}
                                        className="px-3.5 py-1.5 rounded-xl bg-[#1C1614] text-white text-xs font-mono font-medium hover:bg-black transition-all shadow-xs cursor-pointer"
                                    >
                                        + Place 10% box
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleRunAIAnalysis}
                                        disabled={isAnalyzing || !selectedScanId}
                                        className="px-3.5 py-1.5 rounded-xl bg-[#FBEAE3] border border-[#F2D5CA] text-[#9E4D36] text-xs font-mono font-bold hover:bg-[#f7ddd2] transition-all cursor-pointer inline-flex items-center gap-1.5 disabled:opacity-60"
                                    >
                                        {isAnalyzing ? (
                                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                        ) : (
                                            <Sparkles className="w-3.5 h-3.5" />
                                        )}
                                        <span>{isAnalyzing ? 'Analyzing...' : 'Run AI Vision'}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className="px-3.5 py-1.5 rounded-xl bg-white border border-[#E2D9CE] text-[#1C1614] text-xs font-mono font-medium hover:bg-[#F2ECE4] transition-all cursor-pointer"
                                    >
                                        ↗ Drag region
                                    </button>
                                </>
                            )}
                        </div>

                        <div className="relative">
                            <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E2D9CE] text-[11px] font-mono text-[#6A5F57] inline-flex items-center gap-1 cursor-pointer">
                                100% <ChevronDown className="w-3 h-3" />
                            </span>
                        </div>
                    </div>

                    {/* Multi-Angle Selector (shown when left or right 45° angles were captured) */}
                    {(currentScan?.images?.left || currentScan?.images?.right) && (
                        <div className="flex items-center gap-1.5 bg-white border border-[#E5DDD2] rounded-2xl p-1 w-fit">
                            {(['front', 'left', 'right'] as const).map((ang) => {
                                const hasImg = ang === 'front' ? Boolean(currentScan?.images?.front || currentScan?.imageUrl) : Boolean(currentScan?.images?.[ang]);
                                if (!hasImg) return null;
                                return (
                                    <button
                                        key={ang}
                                        type="button"
                                        onClick={() => setActiveViewAngle(ang)}
                                        className={`px-3 py-1 rounded-xl text-[11px] font-mono font-bold transition-all cursor-pointer ${
                                            activeViewAngle === ang
                                                ? 'bg-[#1C1614] text-white'
                                                : 'text-[#6A5F57] hover:bg-[#FAF8F5]'
                                        }`}
                                    >
                                        {ang === 'front' ? 'Front' : ang === 'left' ? 'Left 45°' : 'Right 45°'}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Face Image Container */}
                    <div
                        ref={imageContainerRef}
                        onPointerDown={isVerified ? undefined : handlePointerDown}
                        onPointerMove={isVerified ? undefined : handlePointerMove}
                        onPointerUp={isVerified ? undefined : handlePointerUp}
                        style={{ touchAction: 'none' }}
                        className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-[#EAE2D8] border border-[#E5DDD2] select-none shadow-sm cursor-crosshair"
                    >
                        {/* Top-left Image Meta Badge */}
                        <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full text-[11px] font-mono bg-white/95 backdrop-blur-md text-[#1C1614] font-medium border border-black/10 shadow-xs">
                            {currentScan?.userId?.startsWith('P-') ? currentScan.userId : currentScan?.userId || 'P-024'} · Day {currentScan?.dayNumber || 1} · {activeViewAngle === 'front' ? 'Front view' : activeViewAngle === 'left' ? 'Left 45°' : 'Right 45°'}
                        </div>

                        {/* Portrait Image */}
                        <img
                            src={
                                activeViewAngle === 'left'
                                    ? currentScan?.images?.left || currentScan?.imageUrl || '/images/scan-before-wide.jpg'
                                    : activeViewAngle === 'right'
                                    ? currentScan?.images?.right || currentScan?.imageUrl || '/images/scan-before-wide.jpg'
                                    : currentScan?.images?.front || currentScan?.imageUrl || '/images/scan-before-wide.jpg'
                            }
                            alt="Face scan subject"
                            className="w-full h-full object-cover object-center pointer-events-none"
                        />

                        {/* Bounding Box Annotations */}
                        {regions.map((reg) => {
                            const isHP = reg.type === 'hyperpigmentation';
                            const isLesion = reg.type === 'lesion';
                            const borderColor = isHP ? '#D97352' : isLesion ? '#E07A7A' : '#7B9974';
                            const bgColor = isHP ? 'rgba(217, 115, 82, 0.16)' : isLesion ? 'rgba(224, 122, 122, 0.16)' : 'rgba(123, 153, 116, 0.16)';

                            return (
                                <div
                                    key={reg.id}
                                    style={{
                                        left: `${reg.x}%`,
                                        top: `${reg.y}%`,
                                        width: `${reg.width}%`,
                                        height: `${reg.height}%`,
                                        borderColor,
                                        backgroundColor: bgColor,
                                    }}
                                    className="absolute border rounded transition-all group pointer-events-none"
                                >
                                    <span
                                        style={{ borderColor }}
                                        className="absolute -top-4 left-0 px-1 py-0.2 rounded text-[8px] font-mono bg-white text-[#1C1614] font-bold border shadow-xs pointer-events-auto whitespace-nowrap"
                                    >
                                        {reg.label}
                                    </span>
                                </div>
                            );
                        })}

                        {/* Active Temp Drag Box */}
                        {tempBox && (
                            <div
                                style={{
                                    left: `${tempBox.x}%`,
                                    top: `${tempBox.y}%`,
                                    width: `${tempBox.width}%`,
                                    height: `${tempBox.height}%`,
                                }}
                                className="absolute border-2 border-dashed border-[#1C1614] bg-[#1C1614]/15 rounded pointer-events-none"
                            />
                        )}

                        {/* Bottom-left Coordinate Mode Badge */}
                        <div className="absolute bottom-3 left-3 px-2 py-0.5 rounded text-[9px] font-mono bg-black/60 text-white backdrop-blur-md">
                            NORMALIZED XYWH · 0-1
                        </div>
                    </div>

                    <span className="text-[11px] text-[#7A6F68] m-0">
                        {isVerified
                            ? 'Read-only · Calibrated regions are preserved with this verified record.'
                            : 'Click / tap places a centered 10% × 10% box. Drag for a custom region. Use handles to resize.'}
                    </span>

                    {/* Regions List Card */}
                    <div className="p-4 rounded-2xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#1C1614] font-mono">
                                Regions · {regions.length}
                            </span>
                        </div>

                        <div className="flex flex-col gap-2">
                            {regions.map((r) => {
                                const dotColor =
                                    r.type === 'barrier_redness'
                                        ? 'bg-[#7B9974]'
                                        : r.type === 'lesion'
                                        ? 'bg-[#E07A7A]'
                                        : 'bg-[#D97352]';
                                const displayType =
                                    r.type === 'barrier_redness'
                                        ? 'Barrier redness'
                                        : r.type === 'lesion'
                                        ? 'Active lesion'
                                        : 'Hyperpigmentation';

                                return (
                                    <div
                                        key={r.id}
                                        className="flex items-center justify-between py-1 border-b border-[#FAF6F0] text-xs font-mono"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className={`w-2.5 h-2.5 rounded-sm ${dotColor}`} />
                                            <span className="font-bold text-[#1C1614]">{displayType}</span>
                                            <span className="text-[#8A7F77] text-[11px] ml-2">
                                                x .{(r.x / 100).toFixed(2).slice(2)} y .{(r.y / 100).toFixed(2).slice(2)} w .{(r.width / 100).toFixed(2).slice(2)} h .{(r.height / 100).toFixed(2).slice(2)}
                                            </span>
                                        </div>

                                        {isVerified ? (
                                            <span className="px-2.5 py-0.5 rounded-full text-[10px] text-[#8A7F77] bg-[#FAF8F5] border border-[#E5DDD2]">
                                                Locked
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => deleteRegion(r.id)}
                                                className="px-2.5 py-0.5 rounded-full text-[10px] text-[#8A7F77] hover:text-[#1C1614] bg-white border border-[#E5DDD2] hover:bg-[#F2ECE4] transition-all cursor-pointer"
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <span className="text-[10px] text-[#8A7F77] mt-1">
                            Lesion count is the clinical total; not every lesion requires a separate region.
                        </span>
                    </div>
                </main>

                {/* 3. RIGHT COLUMN: Calibration Inspector */}
                <aside className="lg:col-span-4 p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <h2 className="font-serif text-xl font-normal text-[#1C1614] m-0">
                            {isVerified ? 'Calibrated summary' : 'Calibration'}
                        </h2>
                        {isVerified ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#EFE9E1] text-[#6A5F57] border border-[#E2D9CE]">
                                Locked
                            </span>
                        ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#FBEAE3] text-[#A6533D] font-medium border border-[#F2D5CA]">
                                Unsaved
                            </span>
                        )}
                    </div>

                    {/* Verified Green Banner (Screenshot 2) */}
                    {isVerified && (
                        <div className="p-3 rounded-2xl bg-[#EBF4E8] border border-[#CFE5CA] text-xs font-mono text-[#2F6B38] flex flex-col gap-0.5">
                            <span className="font-bold">Verified by Dr. Rose</span>
                            <span className="text-[11px] text-[#4A7C52]">02 Nov 2026 · 09:38</span>
                            <span className="text-[10px] text-[#4A7C52]">humanVerified: true</span>
                        </div>
                    )}

                    {/* Barrier Classification */}
                    <div className="flex flex-col gap-1.5">
                        <span className="text-xs text-[#7A6F68] font-medium">Barrier classification</span>
                        <div className="flex flex-col gap-1.5">
                            {[
                                { key: 'intact', label: 'Intact / Restored' },
                                { key: 'mildly_impaired', label: 'Mildly Impaired' },
                                { key: 'severely_damaged', label: 'Severely Damaged' },
                            ].map((opt) => (
                                <button
                                    key={opt.key}
                                    type="button"
                                    disabled={isVerified}
                                    onClick={() => setBarrierStatus(opt.key as any)}
                                    className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center gap-2 ${
                                        barrierStatus === opt.key
                                            ? 'bg-[#FCECE7] border-[#F2D5CA] font-bold text-[#1C1614]'
                                            : 'bg-white border-[#E5DDD2] text-[#6A5F57] hover:bg-[#FAF8F5]'
                                    }`}
                                >
                                    <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${barrierStatus === opt.key ? 'border-[#1C1614] bg-[#1C1614]' : 'border-[#A39991]'}`}>
                                        {barrierStatus === opt.key && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                                    </span>
                                    <span>{opt.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Hyperpigmentation Index */}
                    <div className="flex flex-col gap-1.5 pt-1">
                        <span className="text-xs text-[#7A6F68] font-medium">Hyperpigmentation Index</span>
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                                <span className="text-[10px] text-[#8A7F77]">AI estimate</span>
                                <span className="font-serif text-2xl font-normal text-[#1C1614]">
                                    {currentScan?.hyperpigmentationIndex ?? hyperpigmentationIndex}
                                </span>
                            </div>
                            <div className="flex flex-col text-right">
                                <span className="text-[10px] text-[#8A7F77]">Clinician override</span>
                                <span className="font-serif text-2xl font-normal text-[#1C1614]">{hyperpigmentationIndex}</span>
                            </div>
                        </div>

                        <input
                            type="range"
                            min="0"
                            max="100"
                            disabled={isVerified}
                            value={hyperpigmentationIndex}
                            onChange={(e) => setHyperpigmentationIndex(Number(e.target.value))}
                            className="w-full accent-[#D97352] mt-1 cursor-pointer"
                        />

                        <div className="flex items-center justify-between text-[10px] font-mono text-[#8A7F77]">
                            <span>0</span>
                            <span>100</span>
                        </div>
                        <span className="text-[11px] font-mono text-[#7A6F68]">
                            Baseline 68 ➔ 58 · -10 index points
                        </span>
                    </div>

                    {/* Exact Active Lesion Count */}
                    <div className="flex flex-col gap-1.5 pt-1">
                        <span className="text-xs text-[#7A6F68] font-medium">Exact active lesion count</span>
                        <div className="flex items-center justify-between border border-[#E5DDD2] rounded-xl p-2 bg-white text-xs font-mono">
                            <button
                                type="button"
                                disabled={isVerified || lesionCount <= 0}
                                onClick={() => setLesionCount((c) => Math.max(0, c - 1))}
                                className="w-7 h-7 rounded-lg bg-[#FAF8F5] border border-[#E2D9CE] flex items-center justify-center hover:bg-[#F2ECE4] text-[#1C1614]"
                            >
                                <Minus className="w-3 h-3" />
                            </button>
                            <span className="font-bold text-sm text-[#1C1614]">{lesionCount}</span>
                            <button
                                type="button"
                                disabled={isVerified}
                                onClick={() => setLesionCount((c) => c + 1)}
                                className="w-7 h-7 rounded-lg bg-[#FAF8F5] border border-[#E2D9CE] flex items-center justify-center hover:bg-[#F2ECE4] text-[#1C1614]"
                            >
                                <Plus className="w-3 h-3" />
                            </button>
                        </div>
                    </div>

                    {/* Recommended Ingredients */}
                    <div className="flex flex-col gap-1.5 pt-1">
                        <span className="text-xs text-[#7A6F68] font-medium">Recommended ingredients</span>
                        <div className="flex flex-wrap gap-1.5">
                            {ingredients.map((ing) => (
                                <span
                                    key={ing}
                                    className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E2D9CE] text-[11px] font-mono text-[#1C1614] inline-flex items-center gap-1.5"
                                >
                                    <span>{ing}</span>
                                    {!isVerified && (
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveIngredient(ing)}
                                            className="text-[#8A7F77] hover:text-black font-bold"
                                        >
                                            ×
                                        </button>
                                    )}
                                </span>
                            ))}
                        </div>

                        {!isVerified && (
                            <div className="pt-1">
                                {showAddIngredient ? (
                                    <div className="flex items-center gap-1">
                                        <input
                                            type="text"
                                            value={newIngredient}
                                            onChange={(e) => setNewIngredient(e.target.value)}
                                            placeholder="e.g. Niacinamide"
                                            className="flex-1 bg-[#FAF8F5] border border-[#E2D9CE] rounded-lg px-2 py-1 text-xs font-mono text-[#1C1614] focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddIngredient}
                                            className="px-2 py-1 bg-[#1C1614] text-white text-xs rounded-lg font-mono"
                                        >
                                            Add
                                        </button>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setShowAddIngredient(true)}
                                        className="text-[11px] font-mono text-[#1C1614] hover:underline"
                                    >
                                        + Add ingredient
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Active Client Regimen */}
                    <div className="flex flex-col gap-2 pt-1 border-t border-[#E8E2D9] pt-3">
                        <span className="text-xs text-[#7A6F68] font-medium">Active client regimen</span>
                        <div className="flex flex-col gap-1.5">
                            <label className="flex items-center gap-2 text-xs font-mono text-[#1C1614] cursor-pointer">
                                <input type="checkbox" defaultChecked className="accent-[#1C1614] rounded" />
                                <span>Nuru · Tone Serum · PM</span>
                            </label>
                            <label className="flex items-center gap-2 text-xs font-mono text-[#1C1614] cursor-pointer">
                                <input type="checkbox" defaultChecked className="accent-[#1C1614] rounded" />
                                <span>Dala · Barrier Cream · Both</span>
                            </label>
                            <label className="flex items-center gap-2 text-xs font-mono text-[#6A5F57] cursor-pointer">
                                <input type="checkbox" className="accent-[#1C1614] rounded" />
                                <span>Nuru · Daily Fluid · AM</span>
                            </label>
                        </div>

                        <div className="text-[10px] font-mono text-[#8A7F77] leading-relaxed pt-1">
                            Nuru: Azelaic Acid 10% · Niacinamide 2% <br />
                            Dala: Ceramide NP · concentration not supplied
                        </div>

                        {/* Observational Association Badge */}
                        <div className="p-2.5 rounded-xl bg-[#FBEAE3] border border-[#F2D5CA] flex flex-col gap-1 mt-1">
                            <span className="text-[10px] font-mono font-bold text-[#A6533D]">
                                Observational association
                            </span>
                            <span className="text-[10px] text-[#7A6F68] leading-tight">
                                Index change alongside reported use. Clinician review only; not causal efficacy evidence.
                            </span>
                        </div>
                    </div>

                    {/* Clinician Notes */}
                    <div className="flex flex-col gap-1.5 pt-1">
                        <span className="text-xs text-[#7A6F68] font-medium">Clinician notes</span>
                        <textarea
                            rows={3}
                            disabled={isVerified}
                            value={reviewerNotes}
                            onChange={(e) => setReviewerNotes(e.target.value)}
                            className="w-full bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl p-2.5 text-xs font-mono text-[#1C1614] resize-none focus:outline-none"
                        />
                    </div>

                    {/* Primary Action Button */}
                    <div className="pt-2">
                        {isVerified ? (
                            <div className="flex flex-col gap-3">
                                <button
                                    type="button"
                                    disabled
                                    className="w-full py-3 rounded-2xl bg-[#FAF8F5] text-[#1C1614] font-mono font-bold text-xs border border-[#E2D9CE] flex items-center justify-center gap-2 shadow-xs cursor-not-allowed"
                                >
                                    <Check className="w-4 h-4 text-[#3D6B42]" />
                                    <span>✓ Saved to Ground-Truth DB</span>
                                </button>

                                {/* Export Verified Annotations (Screenshot 2) */}
                                <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E2D9CE] flex flex-col gap-2">
                                    <div className="flex items-center justify-between text-xs font-mono font-bold text-[#1C1614]">
                                        <span>Export verified annotations ^</span>
                                    </div>
                                    <span className="text-[10px] text-[#8A7F77] leading-tight">
                                        Authorized admins only · Dr. Rose <br />
                                        Export attribution retained in audit record.
                                    </span>
                                    <div className="flex items-center gap-2 pt-1">
                                        <a
                                            href="/api/dataset-export?format=coco"
                                            target="_blank"
                                            className="w-1/2 py-2 rounded-xl bg-[#1C1614] text-white text-[11px] font-mono font-bold flex items-center justify-center gap-1 hover:bg-black transition-all"
                                        >
                                            <Download className="w-3 h-3" />
                                            <span>↓ COCO JSON</span>
                                        </a>
                                        <a
                                            href="/api/dataset-export?format=yolo"
                                            target="_blank"
                                            className="w-1/2 py-2 rounded-xl bg-[#1C1614] text-white text-[11px] font-mono font-bold flex items-center justify-center gap-1 hover:bg-black transition-all"
                                        >
                                            <Download className="w-3 h-3" />
                                            <span>↓ YOLO</span>
                                        </a>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={handleSaveVerification}
                                disabled={isSaving}
                                className="w-full py-3.5 rounded-2xl bg-[#1C1614] text-white font-mono font-bold text-xs hover:bg-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                            >
                                {isSaving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4 text-[#E89A7F]" />}
                                <span>Save to Ground-Truth DB</span>
                            </button>
                        )}

                        {!isVerified && (
                            <span className="text-[10px] text-[#8A7F77] block text-center mt-2">
                                Saving marks this scan humanVerified: true and attributes the review to Dr. Rose.
                            </span>
                        )}

                        {statusMessage && (
                            <p className="text-xs font-mono text-[#2F6B38] text-center mt-2 m-0 animate-fade-in font-bold">
                                {statusMessage}
                            </p>
                        )}
                    </div>
                </aside>
            </div>

            <QuickScanModal
                isOpen={isQuickScanOpen}
                onClose={() => setIsQuickScanOpen(false)}
                onScanCreated={async (newId) => {
                    await loadScans();
                    setSelectedScanId(newId);
                }}
            />
        </div>
    );
}

export default function AdminTrainingStudioPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-mono text-xs text-[#7A6F68]">Loading Training Studio...</div>}>
            <AdminTrainingStudioContent />
        </Suspense>
    );
}
