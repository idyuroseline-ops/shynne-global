'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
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
    Pill,
    CheckSquare,
    Square,
} from 'lucide-react';
import {
    BarrierHealthStatus,
    ScanRecord,
    SpatialRegion,
    TrainerProfile,
    IngestedProductItem,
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
    const [cohortFilter, setCohortFilter] = useState<string>(cohortParam || 'all');
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);

    // Trainer state
    const [trainers, setTrainers] = useState<TrainerProfile[]>([]);
    const [activeTrainer, setActiveTrainer] = useState<TrainerProfile | null>(null);
    const [trainerDropdownOpen, setTrainerDropdownOpen] = useState(false);

    // Regimen & Products state (M3)
    const [availableProducts, setAvailableProducts] = useState<IngestedProductItem[]>([]);
    const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
    const [correlations, setCorrelations] = useState<IngredientCorrelation[]>([]);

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

    // Fetch all trainer profiles and bind URL evaluator if provided
    const loadTrainers = async () => {
        try {
            const res = await fetch('/api/trainers');
            const json = await res.json();
            const fetchedTrainers: TrainerProfile[] = json?.data || [];

            if (evaluatorParam) {
                const match = fetchedTrainers.find((t) => t.name.toLowerCase() === evaluatorParam.toLowerCase());
                if (match) {
                    setTrainers(fetchedTrainers);
                    setActiveTrainer(match);
                } else {
                    const initials = evaluatorParam
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();
                    const sessionTrainer: TrainerProfile = {
                        id: `eval_${Date.now()}`,
                        name: evaluatorParam,
                        role: 'Clinical Reviewer',
                        initials: initials || 'EV',
                        color: 'bg-[var(--color-peach)]',
                        cohortTags: cohortParam ? [cohortParam] : ['General'],
                        isActive: true,
                        createdAt: new Date().toISOString(),
                    };
                    const merged = [sessionTrainer, ...fetchedTrainers];
                    setTrainers(merged);
                    setActiveTrainer(sessionTrainer);
                }
            } else if (fetchedTrainers.length > 0) {
                setTrainers(fetchedTrainers);
                if (!activeTrainer) setActiveTrainer(fetchedTrainers[0]);
            }
        } catch (err) {
            console.error('Failed to load trainers:', err);
        }
    };

    // Fetch all ingested products
    const loadProducts = async () => {
        try {
            const res = await fetch('/api/products');
            const json = await res.json();
            if (json?.data?.length > 0) {
                setAvailableProducts(json.data);
            }
        } catch (err) {
            console.error('Failed to load products:', err);
        }
    };

    useEffect(() => {
        loadScans();
        loadTrainers();
        loadProducts();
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

            // Initialize active regimen products
            const existingProductIds = scan.activeRegimen?.map((p) => p.id) || [];
            setSelectedProductIds(existingProductIds);
        }
    }, [selectedScanId, scans]);

    // Recalculate ingredient correlations whenever scan or attached products change
    useEffect(() => {
        if (!currentScan) return;
        const attachedProducts = availableProducts.filter((p) => selectedProductIds.includes(p.id));
        const scanWithCurrentOverrides: ScanRecord = {
            ...currentScan,
            hyperpigmentationIndex,
            barrierHealthStatus: barrierStatus,
            activeLesionCount: lesionCount,
            annotationOverrides: {
                ...currentScan.annotationOverrides,
                hyperpigmentation_index: hyperpigmentationIndex,
                barrier_health_status: barrierStatus,
                active_lesion_count: lesionCount,
            },
        };
        const computed = correlateRegimenWithDeltas(scanWithCurrentOverrides, attachedProducts);
        setCorrelations(computed);
    }, [currentScan, selectedProductIds, availableProducts, hyperpigmentationIndex, barrierStatus, lesionCount]);

    const toggleProductAttachment = (productId: string) => {
        setSelectedProductIds((prev) =>
            prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
        );
    };

    // Handle Box Drawing and Instant Click-to-Pin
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
            // If user clicked without dragging, place a default 10% x 10% region centered on the click
            const isClick = tempBox.width <= 2 && tempBox.height <= 2;
            const width = isClick ? 10 : Math.round(tempBox.width);
            const height = isClick ? 10 : Math.round(tempBox.height);
            const x = isClick ? Math.max(0, Math.round(tempBox.x - 5)) : Math.round(tempBox.x);
            const y = isClick ? Math.max(0, Math.round(tempBox.y - 5)) : Math.round(tempBox.y);

            const defaultLabel =
                newRegionType === 'hyperpigmentation'
                    ? 'Melasma Spot'
                    : newRegionType === 'lesion'
                    ? 'Active Blemish'
                    : 'Cheek Redness';

            const newReg: SpatialRegion = {
                id: `anno_${Date.now()}`,
                label: newRegionLabel || defaultLabel,
                type: newRegionType,
                x,
                y,
                width,
                height,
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
                                            <Check className="w-3.5 h-3.5 text-[var(--color-sage)] ml-auto flex-shrink-0" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Exporter Controls (Plain-English Tooltips & Labels) */}
                    <button
                        type="button"
                        onClick={() => handleExportDataset('coco')}
                        title="Download labeled facial boxes formatted as COCO JSON for vision models"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-mono border border-white/15 transition-all shadow-sm"
                    >
                        <Download className="w-3.5 h-3.5 text-[var(--color-sage)]" />
                        <span>Download Labels (COCO)</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => handleExportDataset('yolo')}
                        title="Download normalized bounding coordinates formatted for real-time models (YOLO)"
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-mono border border-white/15 transition-all shadow-sm"
                    >
                        <Download className="w-3.5 h-3.5 text-[var(--color-peach)]" />
                        <span>Download Labels (YOLO)</span>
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
                                filter === 'verified' ? 'bg-[var(--color-sage)] text-black font-bold' : 'text-white/60'
                            }`}
                        >
                            Verified
                        </button>
                        <button
                            type="button"
                            onClick={() => setFilter('pending')}
                            className={`py-1 rounded-lg transition-all ${
                                filter === 'pending' ? 'bg-[var(--color-peach)] text-black font-bold' : 'text-white/60'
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
                                                <span className="w-2 h-2 rounded-full bg-[var(--color-sage)]" title="Verified" />
                                            ) : (
                                                <span className="w-2 h-2 rounded-full bg-[var(--color-peach)] animate-pulse" title="Pending" />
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
                                                <span className="text-[9px] font-mono text-[var(--color-sage)] truncate max-w-[80px]" title={scan.verifiedBy}>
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
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#231a18] p-3 rounded-2xl border border-white/10 text-xs font-mono">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-white/60 text-[11px] font-sans">Spot Type:</span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => setNewRegionType('hyperpigmentation')}
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-medium transition-all flex items-center gap-1.5 ${
                                                newRegionType === 'hyperpigmentation'
                                                    ? 'bg-[var(--color-peach)] text-[#1a110f] shadow-sm font-semibold'
                                                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                                            }`}
                                        >
                                            <span className="w-2 h-2 rounded-full bg-[var(--color-peach)] border border-black/30" />
                                            Melasma / Sun Spot
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setNewRegionType('lesion')}
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-medium transition-all flex items-center gap-1.5 ${
                                                newRegionType === 'lesion'
                                                    ? 'bg-[var(--color-blush)] text-[#1a110f] shadow-sm font-semibold'
                                                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                                            }`}
                                        >
                                            <span className="w-2 h-2 rounded-full bg-[var(--color-blush)] border border-black/30" />
                                            Active Blemish
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setNewRegionType('barrier_redness')}
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-sans font-medium transition-all flex items-center gap-1.5 ${
                                                newRegionType === 'barrier_redness'
                                                    ? 'bg-[var(--color-sage)] text-[#1a110f] shadow-sm font-semibold'
                                                    : 'bg-white/5 text-white/70 hover:bg-white/10'
                                            }`}
                                        >
                                            <span className="w-2 h-2 rounded-full bg-[var(--color-sage)] border border-black/30" />
                                            Barrier Redness
                                        </button>
                                    </div>
                                    <input
                                        type="text"
                                        value={newRegionLabel}
                                        onChange={(e) => setNewRegionLabel(e.target.value)}
                                        placeholder="Custom label (optional)"
                                        className="bg-black/50 border border-white/20 rounded-lg px-2.5 py-1 text-white text-xs font-mono max-w-[170px] placeholder:text-white/30"
                                    />
                                </div>
                                <span className="text-[11px] font-sans text-[var(--color-peach)]/90 hidden md:inline">
                                    💡 Tap face or drag a box to label
                                </span>
                            </div>

                            {/* Canvas Image Container */}
                            <div
                                ref={imageContainerRef}
                                onPointerDown={handlePointerDown}
                                onPointerMove={handlePointerMove}
                                onPointerUp={handlePointerUp}
                                style={{ touchAction: 'none' }}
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
                                                ? 'border-[var(--color-sage)] bg-[var(--color-sage)]/25'
                                                : region.type === 'lesion'
                                                ? 'border-[var(--color-blush)] bg-[var(--color-blush)]/30'
                                                : 'border-[var(--color-peach)] bg-[var(--color-peach)]/25'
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
                                                        ? 'bg-[var(--color-sage)]'
                                                        : r.type === 'lesion'
                                                        ? 'bg-[var(--color-blush)]'
                                                        : 'bg-[var(--color-peach)]'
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
                                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--color-sage)] font-bold bg-[var(--color-sage)]/20 px-2 py-0.5 rounded-full border border-[var(--color-sage)]/40">
                                            <CheckCircle2 className="w-3 h-3" />
                                            <span>Verified</span>
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[var(--color-peach)] font-bold bg-[var(--color-peach)]/20 px-2 py-0.5 rounded-full border border-[var(--color-peach)]/40">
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
                                            ? 'bg-[var(--color-sage)] text-black hover:bg-white'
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

                            {/* Active Client Regimen & AI Correlation Engine (M3) */}
                            <div className="flex flex-col gap-3 p-3.5 rounded-2xl bg-black/40 border border-white/15">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <Pill className="w-3.5 h-3.5 text-[var(--color-peach)]" />
                                        <span className="text-xs font-mono uppercase text-white/80 font-bold">
                                            Active Regimen &amp; Correlation ({selectedProductIds.length})
                                        </span>
                                    </div>
                                    <Link
                                        href="/products"
                                        target="_blank"
                                        className="text-[10px] font-mono text-[var(--color-peach)] hover:underline"
                                    >
                                        + Ingest Products
                                    </Link>
                                </div>

                                {/* Product selection toggle list */}
                                {availableProducts.length === 0 ? (
                                    <div className="text-[11px] font-mono text-white/40 italic py-1">
                                        No ingested products in catalog. Visit the Products page to add bottles.
                                    </div>
                                ) : (
                                    <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto pr-1">
                                        {availableProducts.map((p) => {
                                            const isSelected = selectedProductIds.includes(p.id);
                                            return (
                                                <button
                                                    key={p.id}
                                                    type="button"
                                                    onClick={() => toggleProductAttachment(p.id)}
                                                    className={`w-full flex items-center justify-between p-2 rounded-xl text-left border transition-all text-[11px] font-mono ${
                                                        isSelected
                                                            ? 'bg-[var(--color-peach)]/15 border-[var(--color-peach)]/40 text-white'
                                                            : 'bg-black/30 border-white/10 text-white/60 hover:bg-white/5'
                                                    }`}
                                                >
                                                    <div className="flex items-center gap-2 min-w-0">
                                                        {isSelected ? (
                                                            <CheckSquare className="w-3.5 h-3.5 text-[var(--color-peach)] flex-shrink-0" />
                                                        ) : (
                                                            <Square className="w-3.5 h-3.5 text-white/30 flex-shrink-0" />
                                                        )}
                                                        <span className="truncate font-bold">{p.productName}</span>
                                                    </div>
                                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-white/70 flex-shrink-0">
                                                        {p.bottleSize}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}

                                {/* Computed AI Correlation Badges */}
                                {correlations.length > 0 && (
                                    <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
                                        <span className="text-[10px] font-mono uppercase text-white/50 tracking-wider">
                                            Clinical Ingredient Correlations
                                        </span>
                                        <div className="flex flex-col gap-1 max-h-44 overflow-y-auto pr-1">
                                            {correlations.map((cor, i) => {
                                                const badgeBg =
                                                    cor.correlationType === 'pigment_fading'
                                                        ? 'bg-[var(--color-peach)]/15 border-[var(--color-peach)]/30 text-[var(--color-peach-soft)]'
                                                        : cor.correlationType === 'barrier_repair'
                                                        ? 'bg-[var(--color-sage)]/15 border-[var(--color-sage)]/30 text-[var(--color-sage)]'
                                                        : cor.correlationType === 'lesion_clearance'
                                                        ? 'bg-[var(--color-blush)]/20 border-[var(--color-blush)]/30 text-[var(--color-blush)]'
                                                        : cor.correlationType === 'potential_irritant'
                                                        ? 'bg-[#b8332c]/20 border-[#b8332c]/30 text-[#f6ddd7]'
                                                        : 'bg-white/10 border-white/15 text-white/80';

                                                return (
                                                    <div
                                                        key={i}
                                                        className={`p-2 rounded-xl border flex flex-col gap-0.5 ${badgeBg}`}
                                                    >
                                                        <div className="flex items-center justify-between text-[10px] font-mono">
                                                            <span className="font-bold">
                                                                {cor.ingredientName} {cor.percentage ? `(${cor.percentage})` : ''}
                                                            </span>
                                                            <span className="text-[9px] opacity-80 uppercase tracking-wider">
                                                                {cor.impactScore}
                                                            </span>
                                                        </div>
                                                        <span className="text-[9px] font-sans opacity-70 leading-snug">
                                                            {cor.clinicalEvidence}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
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
                                        <Check className="w-4 h-4 text-[var(--color-forest)]" />
                                    )}
                                    <span>{isSaving ? 'Saving...' : 'Save to Ground-Truth DB'}</span>
                                </button>
                                {statusMessage && (
                                    <p className="text-[11px] font-mono text-[var(--color-sage)] text-center mt-2 m-0 animate-fade-in">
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

export default function AdminTrainingStudioPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center font-mono text-xs text-white/50">Loading Training Studio...</div>}>
            <AdminTrainingStudioContent />
        </Suspense>
    );
}
