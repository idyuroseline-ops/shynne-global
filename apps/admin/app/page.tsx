import Link from 'next/link';
import {
    Sparkles,
    Users,
    Database,
    ShieldCheck,
    Download,
    ArrowUpRight,
    CheckCircle2,
    Clock,
    Plus,
} from 'lucide-react';
import { getAllScans, getAllTraineeSessions, getAllIngestedProducts } from '@shynne/database';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardOverviewPage() {
    const scans = await getAllScans();
    const trainees = await getAllTraineeSessions();
    const products = await getAllIngestedProducts();

    const verifiedCount = scans.filter((s) => s.humanVerified).length;
    const activeTraineesCount = trainees.filter((t) => t.status === 'active').length;

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto flex flex-col gap-8">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-serif text-white tracking-wide m-0">
                        Clinical AI Operations & Training Hub
                    </h1>
                    <p className="text-sm font-sans text-white/60 mt-1 m-0">
                        Manage ground-truth calibration, trainee sessions, and product ingredient intelligence.
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    <Link
                        href="/training-studio"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-md"
                    >
                        <Sparkles className="w-4 h-4 text-[var(--color-peach)]" />
                        <span>Launch Training Studio</span>
                    </Link>
                </div>
            </div>

            {/* Metric Summary Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. Scans */}
                <div className="p-5 rounded-2xl bg-[#231a18] border border-white/10 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-white/60 text-xs font-mono">
                        <span>Total Scans</span>
                        <LayersIcon />
                    </div>
                    <div className="my-3">
                        <span className="text-3xl font-bold font-mono text-white">{scans.length}</span>
                        <span className="text-xs font-mono text-[var(--color-sage)] ml-2">({verifiedCount} verified)</span>
                    </div>
                    <div className="text-[11px] font-mono text-white/40">
                        {Math.round((verifiedCount / (scans.length || 1)) * 100)}% ground-truth coverage
                    </div>
                </div>

                {/* 2. Trainees */}
                <div className="p-5 rounded-2xl bg-[#231a18] border border-white/10 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-white/60 text-xs font-mono">
                        <span>Trainee Reviewers</span>
                        <Users className="w-4 h-4 text-[var(--color-peach)]" />
                    </div>
                    <div className="my-3">
                        <span className="text-3xl font-bold font-mono text-white">{trainees.length}</span>
                        <span className="text-xs font-mono text-[var(--color-peach-soft)] ml-2">({activeTraineesCount} active)</span>
                    </div>
                    <div className="text-[11px] font-mono text-white/40">
                        Clinicians invited to label data
                    </div>
                </div>

                {/* 3. Ingested Products */}
                <div className="p-5 rounded-2xl bg-[#231a18] border border-white/10 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-white/60 text-xs font-mono">
                        <span>Product Catalog</span>
                        <Database className="w-4 h-4 text-[var(--color-peach)]" />
                    </div>
                    <div className="my-3">
                        <span className="text-3xl font-bold font-mono text-white">{products.length}</span>
                        <span className="text-xs font-mono text-white/60 ml-2">products logged</span>
                    </div>
                    <div className="text-[11px] font-mono text-white/40">
                        Mapped to clinical active ingredients
                    </div>
                </div>

                {/* 4. AI Training Datasets */}
                <div className="p-5 rounded-2xl bg-[#231a18] border border-white/10 flex flex-col justify-between">
                    <div className="flex items-center justify-between text-white/60 text-xs font-mono">
                        <span>AI Training Data</span>
                        <ShieldCheck className="w-4 h-4 text-[var(--color-sage)]" />
                    </div>
                    <div className="my-3">
                        <span className="text-2xl font-bold font-mono text-white">COCO &amp; YOLO</span>
                    </div>
                    <div className="text-[11px] font-mono text-[var(--color-sage)]">
                        Ready for AI model training export
                    </div>
                </div>
            </div>

            {/* Navigation & Quick Actions Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card 1: Annotation Studio */}
                <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-xl bg-[var(--color-peach)]/20 border border-[var(--color-peach)]/30 flex items-center justify-center mb-4">
                            <Sparkles className="w-5 h-5 text-[var(--color-peach)]" />
                        </div>
                        <h3 className="text-lg font-serif text-white m-0">1. Training Studio (Face Labeling)</h3>
                        <p className="text-xs font-sans text-white/60 mt-1.5 leading-relaxed">
                            View client facial photos, draw boxes around dark spots and blemishes, and verify diagnosis data.
                        </p>
                    </div>
                    <Link
                        href="/training-studio"
                        className="inline-flex items-center justify-between w-full p-3 rounded-xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-md group"
                    >
                        <span>Open Training Studio</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                </div>

                {/* Card 2: Trainee Invites & Sessions */}
                <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-xl bg-[var(--color-sage)]/20 border border-[var(--color-sage)]/30 flex items-center justify-center mb-4">
                            <Users className="w-5 h-5 text-[var(--color-sage)]" />
                        </div>
                        <h3 className="text-lg font-serif text-white m-0">2. Trainees &amp; Reviewer Invites</h3>
                        <p className="text-xs font-sans text-white/60 mt-1.5 leading-relaxed">
                            Generate unique invite links for doctors and evaluators so they can log in, sign consent, and label scans.
                        </p>
                    </div>
                    <Link
                        href="/trainees"
                        className="inline-flex items-center justify-between w-full p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-white transition-all group"
                    >
                        <span>Add &amp; Invite Trainees</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                </div>

                {/* Card 3: Products & Ingredient Ingestion */}
                <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col justify-between gap-4">
                    <div>
                        <div className="w-10 h-10 rounded-xl bg-[var(--color-peach)]/20 border border-[var(--color-peach)]/30 flex items-center justify-center mb-4">
                            <Database className="w-5 h-5 text-[var(--color-peach)]" />
                        </div>
                        <h3 className="text-lg font-serif text-white m-0">3. Skincare Product Catalog</h3>
                        <p className="text-xs font-sans text-white/60 mt-1.5 leading-relaxed">
                            Log real bottles (cleansers, serums, moisturizers) with AI auto-extraction of active ingredients like Niacinamide or Cica.
                        </p>
                    </div>
                    <Link
                        href="/products"
                        className="inline-flex items-center justify-between w-full p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-mono text-white transition-all group"
                    >
                        <span>Manage Product Catalog</span>
                        <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                </div>
            </div>

            {/* Recent Scans Table Preview */}
            <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-serif text-white m-0">Recent Scans in Queue</h3>
                    <Link href="/training-studio" className="text-xs font-mono text-[var(--color-peach)] hover:underline">
                        View All in Studio →
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs font-mono">
                        <thead>
                            <tr className="border-b border-white/10 text-white/50">
                                <th className="py-2.5 px-3">Scan ID</th>
                                <th className="py-2.5 px-3">Day</th>
                                <th className="py-2.5 px-3">Hyperpigmentation</th>
                                <th className="py-2.5 px-3">Barrier Status</th>
                                <th className="py-2.5 px-3">Status</th>
                                <th className="py-2.5 px-3">Reviewer</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {scans.slice(0, 5).map((scan) => (
                                <tr key={scan._id} className="hover:bg-white/5 transition-colors">
                                    <td className="py-3 px-3 text-white font-bold">{scan._id}</td>
                                    <td className="py-3 px-3 text-white/80">Day {scan.dayNumber}</td>
                                    <td className="py-3 px-3 text-[var(--color-peach)]">{scan.hyperpigmentationIndex} / 100</td>
                                    <td className="py-3 px-3 text-white/70 capitalize">{scan.barrierHealthStatus.replace('_', ' ')}</td>
                                    <td className="py-3 px-3">
                                        {scan.humanVerified ? (
                                            <span className="inline-flex items-center gap-1 text-[var(--color-sage)] bg-[var(--color-forest)]/30 px-2 py-0.5 rounded-full border border-[var(--color-sage)]/30 text-[10px]">
                                                <CheckCircle2 className="w-3 h-3" />
                                                <span>Verified</span>
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-[var(--color-peach)] bg-[var(--color-peach)]/15 px-2 py-0.5 rounded-full border border-[var(--color-peach)]/30 text-[10px]">
                                                <Clock className="w-3 h-3" />
                                                <span>Pending</span>
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3 px-3 text-white/60">{scan.verifiedBy || '—'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function LayersIcon() {
    return (
        <svg className="w-4 h-4 text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
        </svg>
    );
}

