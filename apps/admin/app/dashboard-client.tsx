'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
    Sparkles,
    Users,
    FlaskConical,
    ShieldCheck,
    Clock,
    Camera,
    ArrowRight,
    CheckCircle2,
    Check,
} from 'lucide-react';
import { ScanRecord, TraineeSessionRecord, IngestedProductItem } from '@shynne/types';
import { QuickScanModal } from './components/quick-scan-modal';

interface DashboardClientProps {
    scans: ScanRecord[];
    trainees: TraineeSessionRecord[];
    products: IngestedProductItem[];
}

export function DashboardClient({ scans, trainees, products }: DashboardClientProps) {
    const [isScanModalOpen, setIsScanModalOpen] = useState(false);

    const unverifiedScans = scans.filter((s) => !s.humanVerified);
    const verifiedScans = scans.filter((s) => s.humanVerified);

    return (
        <div className="p-6 md:p-8 max-w-[1600px] mx-auto flex flex-col gap-6 font-sans">
            {/* Quick Scan Modal */}
            <QuickScanModal
                isOpen={isScanModalOpen}
                onClose={() => setIsScanModalOpen(false)}
            />

            {/* Notification Banner: Scans Awaiting Review */}
            {unverifiedScans.length > 0 && (
                <div className="p-4 sm:p-5 rounded-3xl bg-[#FCECE7] border border-[#F5D7CE] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                    <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-2xl bg-[#E89A7F] text-[#1C1614] flex items-center justify-center font-bold text-lg flex-shrink-0">
                            🔔
                        </div>
                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[#9E4D36] font-bold">
                                Action Needed
                            </span>
                            <h3 className="font-serif text-lg text-[#1C1614] m-0">
                                {unverifiedScans.length} {unverifiedScans.length === 1 ? 'Scan' : 'Scans'} Awaiting Your Clinical Review
                            </h3>
                            <p className="text-xs text-[#7A6F68] m-0 mt-0.5">
                                Participants have submitted facial photos and daily skincare routines.
                            </p>
                        </div>
                    </div>

                    <Link
                        href={`/training-studio?scanId=${unverifiedScans[0]._id}`}
                        className="py-2.5 px-5 rounded-xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all flex items-center justify-center gap-2 flex-shrink-0 shadow-xs no-underline"
                    >
                        <span>Review Next Scan</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            )}

            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                        SHYNNE / CLINICAL WORKSPACE
                    </span>
                    <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1C1614] m-0 tracking-tight">
                        Overview &amp; Operations
                    </h1>
                    <p className="text-xs text-[#7A6F68] m-0">
                        Longitudinal clinical trials, participant scans, and model ground-truth verification
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => setIsScanModalOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1C1614] text-white font-mono text-xs font-bold hover:bg-black transition-all shadow-xs cursor-pointer"
                    >
                        <Camera className="w-4 h-4 text-[#E89A7F]" />
                        <span>+ Take a Face Scan</span>
                    </button>

                    <Link
                        href="/training-studio"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E2D9CE] text-[#1C1614] font-mono text-xs font-bold hover:bg-[#F2ECE4] transition-all shadow-xs no-underline"
                    >
                        <Sparkles className="w-4 h-4 text-[#C96B4E]" />
                        <span>Training Studio</span>
                    </Link>
                </div>
            </div>

            {/* 4 Clinical Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Pending Reviews */}
                <div className="p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[#8A7F77] text-xs font-mono">
                        <span>Awaiting Review</span>
                        <Clock className="w-4 h-4 text-[#D97352]" />
                    </div>
                    <div className="my-3">
                        <span className="font-serif text-3xl text-[#1C1614]">{unverifiedScans.length}</span>
                        <span className="text-xs font-mono text-[#A6533D] ml-2">pending</span>
                    </div>
                    <div className="text-[11px] text-[#7A6F68]">
                        Fresh participant submissions
                    </div>
                </div>

                {/* 2. Ground-Truth Verified */}
                <div className="p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[#8A7F77] text-xs font-mono">
                        <span>Ground-Truth Verified</span>
                        <ShieldCheck className="w-4 h-4 text-[#3D6B42]" />
                    </div>
                    <div className="my-3">
                        <span className="font-serif text-3xl text-[#1C1614]">{verifiedScans.length}</span>
                        <span className="text-xs font-mono text-[#2F6B38] ml-2">approved</span>
                    </div>
                    <div className="text-[11px] text-[#7A6F68]">
                        Committed to ground-truth DB
                    </div>
                </div>

                {/* 3. Trainees / Participants */}
                <div className="p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[#8A7F77] text-xs font-mono">
                        <span>Participants &amp; Evaluators</span>
                        <Users className="w-4 h-4 text-[#8A7F77]" />
                    </div>
                    <div className="my-3">
                        <span className="font-serif text-3xl text-[#1C1614]">{trainees.length}</span>
                        <span className="text-xs font-mono text-[#7A6F68] ml-2">enrolled</span>
                    </div>
                    <div className="text-[11px] text-[#7A6F68]">
                        Logging routine &amp; face scans
                    </div>
                </div>

                {/* 4. Products */}
                <div className="p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col justify-between">
                    <div className="flex items-center justify-between text-[#8A7F77] text-xs font-mono">
                        <span>Shelf Catalog</span>
                        <FlaskConical className="w-4 h-4 text-[#8A7F77]" />
                    </div>
                    <div className="my-3">
                        <span className="font-serif text-3xl text-[#1C1614]">{products.length}</span>
                        <span className="text-xs font-mono text-[#7A6F68] ml-2">formulas</span>
                    </div>
                    <div className="text-[11px] text-[#7A6F68]">
                        Confirmed active ingredients
                    </div>
                </div>
            </div>

            {/* Quick Navigation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 1. Training Studio */}
                <div className="p-6 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col justify-between gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-2xl bg-[#F5E8E2] border border-[#EADFD7] flex items-center justify-center mb-3">
                            <Sparkles className="w-5 h-5 text-[#C96B4E]" />
                        </div>
                        <h3 className="font-serif text-lg text-[#1C1614] m-0">1. Calibration &amp; Training Studio</h3>
                        <p className="text-xs text-[#7A6F68] mt-1.5 leading-relaxed m-0">
                            Inspect client facial scans, draw bounding boxes around dark spots and lesions, and commit approved labels.
                        </p>
                    </div>
                    <Link
                        href="/training-studio"
                        className="py-2.5 px-4 rounded-xl bg-[#FAF8F5] border border-[#E2D9CE] hover:bg-[#F2ECE4] text-[#1C1614] font-mono text-xs font-bold transition-all flex items-center justify-between no-underline"
                    >
                        <span>Open Studio</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {/* 2. Participants */}
                <div className="p-6 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col justify-between gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-2xl bg-[#EBF4E8] border border-[#CFE5CA] flex items-center justify-center mb-3">
                            <Users className="w-5 h-5 text-[#2F6B38]" />
                        </div>
                        <h3 className="font-serif text-lg text-[#1C1614] m-0">2. Participants &amp; Remote Invites</h3>
                        <p className="text-xs text-[#7A6F68] mt-1.5 leading-relaxed m-0">
                            Generate shareable mobile Wi-Fi links for clients to input concerns, products, and take phone camera scans.
                        </p>
                    </div>
                    <Link
                        href="/trainees"
                        className="py-2.5 px-4 rounded-xl bg-[#FAF8F5] border border-[#E2D9CE] hover:bg-[#F2ECE4] text-[#1C1614] font-mono text-xs font-bold transition-all flex items-center justify-between no-underline"
                    >
                        <span>Manage Invites</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>

                {/* 3. Products */}
                <div className="p-6 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col justify-between gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-2xl bg-[#F5E8E2] border border-[#EADFD7] flex items-center justify-center mb-3">
                            <FlaskConical className="w-5 h-5 text-[#C96B4E]" />
                        </div>
                        <h3 className="font-serif text-lg text-[#1C1614] m-0">3. Product &amp; Ingredient Catalog</h3>
                        <p className="text-xs text-[#7A6F68] mt-1.5 leading-relaxed m-0">
                            Maintain commercial skincare formulations and map active ingredients to empirical barrier &amp; pigment changes.
                        </p>
                    </div>
                    <Link
                        href="/products"
                        className="py-2.5 px-4 rounded-xl bg-[#FAF8F5] border border-[#E2D9CE] hover:bg-[#F2ECE4] text-[#1C1614] font-mono text-xs font-bold transition-all flex items-center justify-between no-underline"
                    >
                        <span>View Shelf</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                </div>
            </div>

            {/* Scans Queue Table */}
            <div className="p-6 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="font-serif text-xl font-normal text-[#1C1614] m-0">
                            Recent scans in queue
                        </h3>
                        <p className="text-xs text-[#7A6F68] mt-0.5 m-0">
                            Click &quot;Review &amp; Calibrate&quot; on any scan to verify labels and save to the ground-truth DB.
                        </p>
                    </div>
                    <Link href="/training-studio" className="text-xs font-mono text-[#C96B4E] hover:underline no-underline font-bold">
                        View All in Studio →
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs font-mono">
                        <thead>
                            <tr className="border-b border-[#FAF6F0] bg-[#FAF8F5] text-[#8A7F77]">
                                <th className="py-2.5 px-4 font-normal">Participant</th>
                                <th className="py-2.5 px-4 font-normal">Day</th>
                                <th className="py-2.5 px-4 font-normal">HP Index</th>
                                <th className="py-2.5 px-4 font-normal">Barrier Status</th>
                                <th className="py-2.5 px-4 font-normal">Status</th>
                                <th className="py-2.5 px-4 font-normal text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F5EFE7]">
                            {scans.slice(0, 6).map((scan, idx) => {
                                const participantAlias = scan.userId?.startsWith('P-') ? scan.userId : `P-0${24 - idx}`;
                                return (
                                    <tr key={scan._id} className="hover:bg-[#FAF8F5] transition-colors">
                                        <td className="py-3.5 px-4">
                                            <div className="font-bold text-[#1C1614]">{participantAlias}</div>
                                            <div className="text-[10px] text-[#8A7F77]">{new Date(scan.createdAt).toLocaleDateString()}</div>
                                        </td>
                                        <td className="py-3.5 px-4 text-[#6A5F57]">
                                            Day {scan.dayNumber || 14}
                                        </td>
                                        <td className="py-3.5 px-4 font-bold text-[#1C1614]">
                                            {scan.hyperpigmentationIndex || 58} / 100
                                        </td>
                                        <td className="py-3.5 px-4 text-[#6A5F57] capitalize">
                                            {(scan.barrierHealthStatus || 'mildly_impaired').replace('_', ' ')}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            {scan.humanVerified ? (
                                                <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] font-medium flex items-center gap-1 w-fit">
                                                    <Check className="w-3 h-3" />
                                                    <span>Verified</span>
                                                </span>
                                            ) : (
                                                <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-medium flex items-center gap-1 w-fit">
                                                    <Clock className="w-3 h-3" />
                                                    <span>Pending Review</span>
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3.5 px-4 text-right">
                                            <Link
                                                href={`/training-studio?scanId=${scan._id}`}
                                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#E2D9CE] hover:bg-[#1C1614] hover:text-white text-[#1C1614] text-[11px] font-mono font-bold transition-all cursor-pointer no-underline"
                                            >
                                                <span>Review &amp; Calibrate</span>
                                                <ArrowRight className="w-3 h-3" />
                                            </Link>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
