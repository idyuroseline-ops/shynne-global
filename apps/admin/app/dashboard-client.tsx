'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
    Sparkles,
    Users,
    Database,
    ShieldCheck,
    Clock,
    Camera,
    ArrowRight,
    CheckCircle2,
    AlertCircle,
    ArrowUpRight,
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
    const activeTrainees = trainees.filter((t) => t.status === 'active');

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto flex flex-col gap-8 font-sans">
            {/* Quick Scan Modal */}
            <QuickScanModal
                isOpen={isScanModalOpen}
                onClose={() => setIsScanModalOpen(false)}
            />

            {/* Notification Banner: Scans Awaiting Review */}
            {unverifiedScans.length > 0 && (
                <div className="p-4 sm:p-5 rounded-3xl bg-[var(--color-peach)]/15 border border-[var(--color-peach)]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in shadow-lg">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-[var(--color-peach)] text-[#181312] flex items-center justify-center font-bold flex-shrink-0">
                            🔔
                        </div>
                        <div>
                            <span className="text-xs font-mono uppercase tracking-wider text-[var(--color-peach)] font-bold">
                                Action Needed
                            </span>
                            <h3 className="text-base font-serif text-white m-0">
                                {unverifiedScans.length} {unverifiedScans.length === 1 ? 'Scan' : 'Scans'} Awaiting Your Clinical Review
                            </h3>
                            <p className="text-xs font-sans text-white/60 m-0 mt-0.5">
                                Participants have submitted fresh face scans and daily skincare routines.
                            </p>
                        </div>
                    </div>

                    <Link
                        href={`/training-studio?scanId=${unverifiedScans[0]._id}`}
                        className="py-2.5 px-5 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all flex items-center justify-center gap-2 flex-shrink-0 shadow-md"
                    >
                        <span>Review Next Scan</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            )}

            {/* Page Header with Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-serif text-white tracking-wide m-0">
                        Clinician Dashboard &amp; Training Hub
                    </h1>
                    <p className="text-sm font-sans text-white/60 mt-1 m-0">
                        Review participant face scans, verify skin labels, and calibrate your AI models.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={() => setIsScanModalOpen(true)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[var(--color-peach)] text-[#181312] font-mono text-xs font-bold hover:bg-white transition-all shadow-md cursor-pointer"
                    >
                        <Camera className="w-4 h-4" />
                        <span>Take a Face Scan</span>
                    </button>

                    <Link
                        href="/training-studio"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold border border-white/10 transition-all shadow-md"
                    >
                        <Sparkles className="w-4 h-4 text-[var(--color-peach)]" />
                        <span>Training Studio</span>
                    </Link>
                </div>
            </div>

            {/* 4 Simple Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Pending Reviews */}
                <div className="p-5 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-white/60 text-xs font-mono">
                        <span>Awaiting Review</span>
                        <Clock className="w-4 h-4 text-[var(--color-peach)]" />
                    </div>
                    <div className="my-3">
                        <span className="text-3xl font-bold font-mono text-white">{unverifiedScans.length}</span>
                        <span className="text-xs font-mono text-[var(--color-peach)] ml-2">pending</span>
                    </div>
                    <div className="text-[11px] font-mono text-white/40">
                        New scans from participants
                    </div>
                </div>

                {/* 2. Ground-Truth Verified */}
                <div className="p-5 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-white/60 text-xs font-mono">
                        <span>Ground-Truth Verified</span>
                        <ShieldCheck className="w-4 h-4 text-[var(--color-sage)]" />
                    </div>
                    <div className="my-3">
                        <span className="text-3xl font-bold font-mono text-white">{verifiedScans.length}</span>
                        <span className="text-xs font-mono text-[var(--color-sage)] ml-2">approved</span>
                    </div>
                    <div className="text-[11px] font-mono text-white/40">
                        Saved into permanent ground-truth DB
                    </div>
                </div>

                {/* 3. Trainees / Participants */}
                <div className="p-5 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-white/60 text-xs font-mono">
                        <span>Participants &amp; Trainees</span>
                        <Users className="w-4 h-4 text-[var(--color-peach)]" />
                    </div>
                    <div className="my-3">
                        <span className="text-3xl font-bold font-mono text-white">{trainees.length}</span>
                        <span className="text-xs font-mono text-white/60 ml-2">({activeTrainees.length} active)</span>
                    </div>
                    <div className="text-[11px] font-mono text-white/40">
                        Users logging routines &amp; scans
                    </div>
                </div>

                {/* 4. Products */}
                <div className="p-5 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-white/60 text-xs font-mono">
                        <span>Product Catalog</span>
                        <Database className="w-4 h-4 text-[var(--color-peach)]" />
                    </div>
                    <div className="my-3">
                        <span className="text-3xl font-bold font-mono text-white">{products.length}</span>
                        <span className="text-xs font-mono text-white/60 ml-2">bottles</span>
                    </div>
                    <div className="text-[11px] font-mono text-white/40">
                        Serums, moisturizers &amp; actives
                    </div>
                </div>
            </div>

            {/* Quick Navigation Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 1. Training Studio */}
                <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-2xl bg-[var(--color-peach)]/20 border border-[var(--color-peach)]/30 flex items-center justify-center mb-4">
                            <Sparkles className="w-5 h-5 text-[var(--color-peach)]" />
                        </div>
                        <h3 className="text-lg font-serif text-white m-0">1. Review &amp; Calibrate Scans</h3>
                        <p className="text-xs font-sans text-white/60 mt-1.5 leading-relaxed">
                            Inspect facial images, verify AI bounding boxes, adjust skin indexes, and commit approved labels to the ground-truth database.
                        </p>
                    </div>
                    <Link
                        href="/training-studio"
                        className="inline-flex items-center justify-between w-full p-3 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-md group"
                    >
                        <span>Open Training Studio</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                </div>

                {/* 2. Trainees */}
                <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-2xl bg-[var(--color-sage)]/20 border border-[var(--color-sage)]/30 flex items-center justify-center mb-4">
                            <Users className="w-5 h-5 text-[var(--color-sage)]" />
                        </div>
                        <h3 className="text-lg font-serif text-white m-0">2. Invite Participants &amp; Trainees</h3>
                        <p className="text-xs font-sans text-white/60 mt-1.5 leading-relaxed">
                            Generate shareable invite links for clients and participants. They enter their concerns, products, and take camera scans on their phones.
                        </p>
                    </div>
                    <Link
                        href="/trainees"
                        className="inline-flex items-center justify-between w-full p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-white transition-all group"
                    >
                        <span>Manage Invites &amp; Links</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                </div>

                {/* 3. Products */}
                <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-2xl bg-[var(--color-peach)]/20 border border-[var(--color-peach)]/30 flex items-center justify-center mb-4">
                            <Database className="w-5 h-5 text-[var(--color-peach)]" />
                        </div>
                        <h3 className="text-lg font-serif text-white m-0">3. Skincare Product Catalog</h3>
                        <p className="text-xs font-sans text-white/60 mt-1.5 leading-relaxed">
                            Log skincare bottles with AI ingredient auto-extraction. Products attach to client scans to correlate ingredients with skin improvements.
                        </p>
                    </div>
                    <Link
                        href="/products"
                        className="inline-flex items-center justify-between w-full p-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-white transition-all group"
                    >
                        <span>View Product Catalog</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                </div>
            </div>

            {/* Scans Queue Table */}
            <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-base font-serif text-white m-0">Participant Scans in Queue</h3>
                        <p className="text-xs font-sans text-white/50 mt-0.5 m-0">
                            Click &quot;Review &amp; Calibrate&quot; on any scan to verify labels and save to the ground-truth DB.
                        </p>
                    </div>
                    <Link href="/training-studio" className="text-xs font-mono text-[var(--color-peach)] hover:underline">
                        View All in Studio →
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs font-mono">
                        <thead>
                            <tr className="border-b border-white/10 text-white/50">
                                <th className="py-2.5 px-3">Participant / User</th>
                                <th className="py-2.5 px-3">Day</th>
                                <th className="py-2.5 px-3">HP Index</th>
                                <th className="py-2.5 px-3">Barrier Status</th>
                                <th className="py-2.5 px-3">Status</th>
                                <th className="py-2.5 px-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {scans.slice(0, 8).map((scan) => (
                                <tr key={scan._id} className="hover:bg-white/5 transition-colors">
                                    <td className="py-3 px-3">
                                        <div className="font-bold text-white">{scan.userId}</div>
                                        <div className="text-[10px] text-white/40">{new Date(scan.createdAt).toLocaleDateString()}</div>
                                    </td>
                                    <td className="py-3 px-3 text-white/80">Day {scan.dayNumber}</td>
                                    <td className="py-3 px-3 text-[var(--color-peach)] font-bold">{scan.hyperpigmentationIndex} / 100</td>
                                    <td className="py-3 px-3 text-white/70 capitalize">{scan.barrierHealthStatus.replace('_', ' ')}</td>
                                    <td className="py-3 px-3">
                                        {scan.humanVerified ? (
                                            <span className="inline-flex items-center gap-1 text-[var(--color-sage)] bg-[var(--color-forest)]/30 px-2.5 py-0.5 rounded-full border border-[var(--color-sage)]/30 text-[10px] font-bold">
                                                <CheckCircle2 className="w-3 h-3" />
                                                <span>Verified Ground-Truth</span>
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-[var(--color-peach)] bg-[var(--color-peach)]/15 px-2.5 py-0.5 rounded-full border border-[var(--color-peach)]/30 text-[10px] font-bold animate-pulse">
                                                <Clock className="w-3 h-3" />
                                                <span>Needs Your Review</span>
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3 px-3 text-right">
                                        <Link
                                            href={`/training-studio?scanId=${scan._id}`}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white text-white hover:text-black font-bold text-[11px] transition-all cursor-pointer"
                                        >
                                            <span>Review &amp; Calibrate</span>
                                            <ArrowRight className="w-3 h-3" />
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

