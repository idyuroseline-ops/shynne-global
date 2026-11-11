'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    ShieldCheck,
    CheckCircle2,
    XCircle,
    AlertCircle,
    UserCheck,
    Sparkles,
    Eye,
    MessageSquare,
    Check,
    X,
    Filter,
} from 'lucide-react';
import { ScanRecord, ReviewerRecord } from '@shynne/types';
import { ShynneLogo } from '../components/shynne-logo';

function ReviewerPortalContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [reviewer, setReviewer] = useState<ReviewerRecord | null>(null);
    const [scans, setScans] = useState<ScanRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Selected scan for in-depth review
    const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);
    const [selectedAngle, setSelectedAngle] = useState<'front' | 'left' | 'right'>('front');
    const [reviewerNotes, setReviewerNotes] = useState('');
    const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);
    const [decisionFeedback, setDecisionFeedback] = useState<string | null>(null);

    // Filter by pending vs reviewed
    const [filterStatus, setFilterStatus] = useState<'pending' | 'all'>('pending');

    useEffect(() => {
        if (!token) {
            setError('Review link missing or invalid. Please access this portal via your unique evaluator link.');
            setIsLoading(false);
            return;
        }

        async function init() {
            try {
                // Verify reviewer token
                const revRes = await fetch(`/api/reviewers?token=${encodeURIComponent(token!)}`);
                const revJson = await revRes.json();

                if (!revRes.ok || !revJson?.data) {
                    setError('Evaluator access revoked or token expired. Please reach out to your clinical coordinator.');
                    setIsLoading(false);
                    return;
                }

                setReviewer(revJson.data);

                // Fetch scans
                const scansRes = await fetch('/api/scans');
                const scansJson = await scansRes.json();
                if (scansJson?.data) {
                    setScans(scansJson.data);
                    if (scansJson.data.length > 0) {
                        setSelectedScan(scansJson.data[0]);
                        setReviewerNotes(scansJson.data[0].annotationOverrides?.reviewer_notes || '');
                    }
                }
            } catch (err: any) {
                setError('Network error loading review queue.');
            } finally {
                setIsLoading(false);
            }
        }

        init();
    }, [token]);

    async function handleReviewDecision(scanId: string, approved: boolean) {
        if (!reviewer) return;
        setIsSubmittingDecision(true);
        setDecisionFeedback(null);

        try {
            const res = await fetch('/api/scans', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    scanId,
                    humanVerified: approved,
                    verifiedBy: `${reviewer.name} (${reviewer.title})`,
                    reviewerNotes: reviewerNotes.trim() || (approved ? 'Clinically approved' : 'Recommendation adjusted / rejected'),
                }),
            });

            if (res.ok) {
                const updated = await res.json();
                setScans((prev) =>
                    prev.map((s) => (s._id === scanId ? updated.data : s))
                );
                setSelectedScan(updated.data);
                setDecisionFeedback(approved ? 'Scan recommendations approved!' : 'Scan flagged / rejected.');
                setTimeout(() => setDecisionFeedback(null), 3000);
            }
        } catch (err) {
            console.error('Failed to submit review decision', err);
        } finally {
            setIsSubmittingDecision(false);
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center font-sans text-[#1C1614]">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-6 h-6 border-2 border-[#1C1614] border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs font-mono tracking-wider text-[#7A6F68]">Authenticating Evaluator Token...</span>
                </div>
            </div>
        );
    }

    if (error || !reviewer) {
        return (
            <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-6 font-sans text-[#1C1614]">
                <div className="max-w-md w-full bg-white rounded-3xl border border-[#E5DDD2] p-8 shadow-xs text-center flex flex-col items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                        <AlertCircle className="w-6 h-6" />
                    </div>
                    <h1 className="font-serif text-2xl font-normal text-[#1C1614]">Portal Access Required</h1>
                    <p className="text-xs text-[#7A6F68] leading-relaxed">
                        {error || 'Invalid reviewer token. Please check the URL provided to you by your clinical director.'}
                    </p>
                </div>
            </div>
        );
    }

    const filteredScans = scans.filter((s) => {
        if (filterStatus === 'pending') return !s.humanVerified;
        return true;
    });

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1614] flex flex-col font-sans">
            {/* Top Minimal Evaluator Header (No admin navigation) */}
            <header className="bg-white/90 backdrop-blur-md border-b border-[#E5DDD2] px-6 py-4 sticky top-0 z-30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <ShynneLogo
                        width={110}
                        height={40}
                        className="h-7 w-auto object-contain"
                        priority
                    />
                    <span className="h-4 w-px bg-[#E5DDD2]" />
                    <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] font-semibold uppercase tracking-wider">
                            Reviewer Workbench
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <div className="text-xs font-bold text-[#1C1614]">{reviewer.name}</div>
                        <div className="text-[10px] font-mono text-[#7A6F68]">{reviewer.title}</div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#1C1614] text-white flex items-center justify-center font-mono text-xs font-bold">
                        {reviewer.name.charAt(0)}
                    </div>
                </div>
            </header>

            {/* Workbench Body */}
            <div className="max-w-[1600px] w-full mx-auto p-6 md:p-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Side: Review Queue List */}
                <div className="lg:col-span-4 bg-white rounded-3xl border border-[#E5DDD2] p-5 shadow-xs flex flex-col gap-4">
                    <div className="flex items-center justify-between pb-2 border-b border-[#F0EAE2]">
                        <div>
                            <h2 className="font-serif text-lg font-normal text-[#1C1614] m-0">Evaluation Queue</h2>
                            <p className="text-[11px] text-[#7A6F68] m-0">Scans awaiting clinical verification</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setFilterStatus(filterStatus === 'pending' ? 'all' : 'pending')}
                            className="px-2.5 py-1 rounded-lg bg-[#FAF8F5] border border-[#E5DDD2] text-[10px] font-mono font-medium text-[#6A5F57] hover:text-[#1C1614] transition-colors"
                        >
                            {filterStatus === 'pending' ? 'Showing: Pending' : 'Showing: All Scans'}
                        </button>
                    </div>

                    <div className="flex flex-col gap-2.5 max-h-[70vh] overflow-y-auto pr-1">
                        {filteredScans.length === 0 ? (
                            <div className="py-12 text-center text-xs font-mono text-[#8A7F77] flex flex-col items-center gap-2">
                                <CheckCircle2 className="w-6 h-6 text-[#3D6B42]" />
                                <span>All scans have been verified!</span>
                            </div>
                        ) : (
                            filteredScans.map((scan) => {
                                const isSelected = selectedScan?._id === scan._id;
                                return (
                                    <div
                                        key={scan._id}
                                        onClick={() => {
                                            setSelectedScan(scan);
                                            setReviewerNotes(scan.annotationOverrides?.reviewer_notes || '');
                                        }}
                                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                                            isSelected
                                                ? 'bg-[#FAF6F0] border-[#1C1614] shadow-xs'
                                                : 'bg-white border-[#E8DFD3] hover:border-[#1C1614]/40'
                                        }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-xl overflow-hidden bg-stone-100 border border-[#E5DDD2] shrink-0">
                                                <img
                                                    src={scan.imageUrl || '/images/scan-before-wide.jpg'}
                                                    alt="Scan thumbnail"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-bold text-xs text-[#1C1614]">
                                                        {scan.userId || 'Participant'}
                                                    </span>
                                                    <span className="text-[10px] font-mono text-[#7A6F68]">
                                                        Day {scan.dayNumber}
                                                    </span>
                                                </div>
                                                <div className="text-[10px] font-mono text-[#8A7F77]">
                                                    {new Date(scan.createdAt).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            {scan.humanVerified ? (
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] font-medium">
                                                    Approved
                                                </span>
                                            ) : (
                                                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-medium">
                                                    Pending
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right Side: Scan Evaluation Inspector & Decision Panel */}
                <div className="lg:col-span-8 bg-white rounded-3xl border border-[#E5DDD2] p-6 shadow-xs flex flex-col gap-6">
                    {selectedScan ? (
                        <>
                            {/* Scan Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#F0EAE2]">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#8A7F77] font-bold">
                                            Longitudinal Evaluation
                                        </span>
                                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF8F5] border border-[#E5DDD2] text-[#6A5F57]">
                                            Day {selectedScan.dayNumber}
                                        </span>
                                    </div>
                                    <h3 className="font-serif text-2xl font-normal text-[#1C1614] m-0 mt-0.5">
                                        Subject ID: {selectedScan.userId}
                                    </h3>
                                </div>

                                <div>
                                    {selectedScan.humanVerified ? (
                                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] text-xs font-mono font-medium">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            <span>Verified by {selectedScan.verifiedBy || 'Evaluator'}</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] text-xs font-mono font-medium">
                                            <AlertCircle className="w-3.5 h-3.5" />
                                            <span>Awaiting Your Review</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Scan Image & Model Analysis Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                                {/* Left: High-Res Scan Viewport with Angle Switcher */}
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-mono uppercase tracking-wider text-[#7A6F68]">
                                            Facial Capture Angles
                                        </span>
                                        <div className="flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-lg border border-[#E5DDD2]">
                                            {(['front', 'left', 'right'] as const).map((ang) => {
                                                const hasAngleImage = ang === 'front'
                                                    ? Boolean(selectedScan.images?.front || selectedScan.imageUrl)
                                                    : Boolean(selectedScan.images?.[ang]);
                                                return (
                                                    <button
                                                        key={ang}
                                                        type="button"
                                                        onClick={() => setSelectedAngle(ang)}
                                                        className={`px-2 py-0.5 rounded text-[10px] font-mono capitalize transition-all cursor-pointer ${
                                                            selectedAngle === ang
                                                                ? 'bg-[#1C1614] text-white font-bold'
                                                                : hasAngleImage
                                                                ? 'text-[#5A5049] hover:bg-[#F2ECE4]'
                                                                : 'text-[#B0A59C] opacity-60'
                                                        }`}
                                                    >
                                                        {ang} {hasAngleImage ? '' : '(N/A)'}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Viewport Frame */}
                                    <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-stone-100 border border-[#E5DDD2] relative shadow-inner">
                                        {(() => {
                                            const displayUrl = selectedAngle === 'front'
                                                ? (selectedScan.images?.front || selectedScan.imageUrl)
                                                : (selectedScan.images?.[selectedAngle] || selectedScan.imageUrl);

                                            if (!displayUrl) {
                                                return (
                                                    <div className="w-full h-full flex flex-col items-center justify-center text-xs text-[#7A6F68] gap-1.5">
                                                        <AlertCircle className="w-5 h-5 text-amber-600" />
                                                        <span>No image recorded for this angle</span>
                                                    </div>
                                                );
                                            }

                                            return (
                                                <img
                                                    src={displayUrl}
                                                    alt={`Clinical scan ${selectedAngle} view`}
                                                    className="w-full h-full object-cover"
                                                />
                                            );
                                        })()}
                                        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-[10px] font-mono flex items-center gap-2">
                                            <span className="capitalize">{selectedAngle} angle</span>
                                            <span>·</span>
                                            <span>Day {selectedScan.dayNumber}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Right: AI Diagnostic Metrics */}
                                <div className="flex flex-col gap-4">
                                    <span className="text-xs font-mono uppercase tracking-wider text-[#7A6F68]">
                                        AI Detected Biomarkers &amp; Actives
                                    </span>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2]">
                                            <div className="text-[10px] font-mono text-[#8A7F77] uppercase">Pigmentation Index</div>
                                            <div className="text-xl font-bold font-serif text-[#1C1614] mt-0.5">
                                                {selectedScan.hyperpigmentationIndex ?? 42}/100
                                            </div>
                                        </div>

                                        <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2]">
                                            <div className="text-[10px] font-mono text-[#8A7F77] uppercase">Barrier Health</div>
                                            <div className="text-sm font-bold capitalize text-[#1C1614] mt-1.5">
                                                {selectedScan.barrierHealthStatus?.replace('_', ' ') || 'Normal'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Recommended Ingredients */}
                                    <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] flex flex-col gap-2">
                                        <div className="text-[10px] font-mono text-[#8A7F77] uppercase font-bold">
                                            Model Recommended Actives
                                        </div>
                                        <div className="flex flex-wrap gap-1.5">
                                            {(selectedScan.recommendedIngredients || ['Azelaic Acid', 'Niacinamide']).map((ing, i) => (
                                                <span
                                                    key={i}
                                                    className="px-2.5 py-1 rounded-lg bg-white border border-[#E2D9CE] text-xs font-sans text-[#1C1614]"
                                                >
                                                    {ing}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Reported Routine Context */}
                                    {selectedScan.annotationOverrides?.reviewer_notes && (
                                        <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] flex flex-col gap-1 text-xs">
                                            <span className="text-[10px] font-mono text-[#8A7F77] uppercase font-bold">
                                                Participant Log Context
                                            </span>
                                            <p className="text-[#5A5049] m-0">
                                                {selectedScan.annotationOverrides.reviewer_notes}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Evaluator Action Panel */}
                            <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5DDD2] flex flex-col gap-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <UserCheck className="w-4 h-4 text-[#3D6B42]" />
                                        <span className="text-xs font-mono uppercase tracking-wider font-bold text-[#1C1614]">
                                            Clinical Decision &amp; Feedback
                                        </span>
                                    </div>
                                    {decisionFeedback && (
                                        <span className="text-xs font-mono text-[#3D6B42] font-semibold animate-fade-in">
                                            {decisionFeedback}
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-col gap-1.5">
                                    <label className="text-[11px] font-mono text-[#7A6F68]">
                                        Clinical notes / protocol adjustments (visible to study lead)
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={reviewerNotes}
                                        onChange={(e) => setReviewerNotes(e.target.value)}
                                        placeholder="Add clinical observation or dosage adjustment here..."
                                        className="w-full bg-white border border-[#E2D9CE] rounded-xl p-3 text-xs font-sans text-[#1C1614] focus:outline-none focus:border-[#1C1614]"
                                    />
                                </div>

                                <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                                    <button
                                        type="button"
                                        disabled={isSubmittingDecision}
                                        onClick={() => handleReviewDecision(selectedScan._id, true)}
                                        className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-[#2F6B38] hover:bg-[#25572D] text-white text-xs font-mono font-bold tracking-wide transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                                    >
                                        <Check className="w-4 h-4" />
                                        <span>Approve Scan &amp; Recommendations</span>
                                    </button>

                                    <button
                                        type="button"
                                        disabled={isSubmittingDecision}
                                        onClick={() => handleReviewDecision(selectedScan._id, false)}
                                        className="w-full sm:w-auto py-3 px-4 rounded-xl bg-white border border-red-200 text-red-700 hover:bg-red-50 text-xs font-mono font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                                    >
                                        <X className="w-4 h-4" />
                                        <span>Reject / Request Adjustment</span>
                                    </button>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="py-20 text-center text-xs font-mono text-[#8A7F77]">
                            Select a scan from the queue to begin review.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function ReviewerPortalPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center font-mono text-xs text-[#7A6F68]">
                    Loading reviewer workbench...
                </div>
            }
        >
            <ReviewerPortalContent />
        </Suspense>
    );
}
