'use client';

import React, { useState, useEffect } from 'react';
import {
    UserCheck,
    Plus,
    Copy,
    Check,
    ExternalLink,
    Shield,
    Trash2,
    Search,
    Sparkles,
    CheckCircle2,
    Clock,
} from 'lucide-react';
import { ReviewerRecord } from '@shynne/types';

export default function ReviewersManagementPage() {
    const [reviewers, setReviewers] = useState<ReviewerRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [copiedToken, setCopiedToken] = useState<string | null>(null);

    // New reviewer form modal / drawer state
    const [name, setName] = useState('');
    const [title, setTitle] = useState('Dermatology Evaluator');
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [origin, setOrigin] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            setOrigin(window.location.origin);
        }
        loadReviewers();
    }, []);

    async function loadReviewers() {
        setIsLoading(true);
        try {
            const res = await fetch('/api/reviewers');
            const json = await res.json();
            if (json?.data) {
                setReviewers(json.data);
            }
        } catch (err) {
            console.error('Failed to load reviewers', err);
        } finally {
            setIsLoading(false);
        }
    }

    async function handleCreateReviewer(e: React.FormEvent) {
        e.preventDefault();
        if (!name.trim()) return;

        setIsSubmitting(true);
        try {
            const res = await fetch('/api/reviewers', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim(), title: title.trim(), email: email.trim() }),
            });

            if (res.ok) {
                setName('');
                setEmail('');
                await loadReviewers();
            }
        } catch (err) {
            console.error('Error creating reviewer', err);
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleDeleteReviewer(id: string) {
        if (!confirm('Are you sure you want to deactivate and remove this reviewer?')) return;
        try {
            const res = await fetch(`/api/reviewers?id=${encodeURIComponent(id)}`, {
                method: 'DELETE',
            });
            if (res.ok) {
                await loadReviewers();
            }
        } catch (err) {
            console.error('Error deleting reviewer', err);
        }
    }

    function copyReviewerLink(token: string) {
        const url = `${origin || 'http://localhost:3001'}/review?token=${token}`;
        navigator.clipboard.writeText(url);
        setCopiedToken(token);
        setTimeout(() => setCopiedToken(null), 2500);
    }

    const filtered = reviewers.filter(
        (r) =>
            r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (r.email && r.email.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="p-6 md:p-8 max-w-[1400px] mx-auto flex flex-col gap-8 font-sans text-[#1C1614]">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1C1614]/5 border border-[#1C1614]/10 w-fit text-[10px] font-mono uppercase tracking-widest text-[#1C1614]/70">
                        <UserCheck className="w-3 h-3 text-[#3D6B42]" />
                        <span>Clinical Governance</span>
                    </div>
                    <h1 className="font-serif text-3xl sm:text-4xl font-light text-[#1C1614] m-0 tracking-tight">
                        Reviewer Access &amp; Portals
                    </h1>
                    <p className="text-xs text-[#7A6F68] m-0 max-w-xl">
                        Create dedicated review links for clinicians and estheticians. Reviewers only see scan data and recommendations to approve or disapprove, with zero access to admin settings.
                    </p>
                </div>
            </div>

            {/* Grid Layout: Create Form + Reviewers List */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left Card: Create New Reviewer */}
                <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5DDD2] p-6 shadow-xs flex flex-col gap-5">
                    <div className="flex items-center gap-2.5 pb-2 border-b border-[#F0EAE2]">
                        <div className="w-8 h-8 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] flex items-center justify-center text-[#1C1614]">
                            <Plus className="w-4 h-4" />
                        </div>
                        <div>
                            <h2 className="font-serif text-lg font-normal text-[#1C1614] m-0">Generate Reviewer Link</h2>
                            <p className="text-[11px] text-[#7A6F68] m-0">Zero-friction token link for independent evaluation</p>
                        </div>
                    </div>

                    <form onSubmit={handleCreateReviewer} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-mono uppercase tracking-wider text-[#7A6F68]">Reviewer Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Dr. K. Mensah"
                                className="w-full bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3.5 py-2.5 text-xs font-sans text-[#1C1614] focus:outline-none focus:border-[#1C1614]"
                                required
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-mono uppercase tracking-wider text-[#7A6F68]">Professional Title / Role</label>
                            <select
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="w-full bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3.5 py-2.5 text-xs font-sans text-[#1C1614] focus:outline-none focus:border-[#1C1614]"
                            >
                                <option value="Dermatology Evaluator">Dermatology Evaluator</option>
                                <option value="Licensed Esthetician">Licensed Esthetician</option>
                                <option value="Skin Barrier Specialist">Skin Barrier Specialist</option>
                                <option value="Clinical Formulation Lead">Clinical Formulation Lead</option>
                                <option value="Independent Reviewer">Independent Reviewer</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-xs font-mono uppercase tracking-wider text-[#7A6F68]">Email (Optional reference)</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="e.g. reviewer@clinic.org"
                                className="w-full bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl px-3.5 py-2.5 text-xs font-sans text-[#1C1614] focus:outline-none focus:border-[#1C1614]"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting || !name.trim()}
                            className="w-full mt-2 py-3 bg-[#1C1614] hover:bg-black text-white rounded-xl text-xs font-mono font-bold tracking-wide transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                            <Sparkles className="w-3.5 h-3.5 text-[#E89A7F]" />
                            <span>{isSubmitting ? 'Generating...' : 'Create Reviewer & Generate Link'}</span>
                        </button>
                    </form>

                    <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E8DFD3] text-[11px] text-[#7A6F68] flex items-start gap-2.5 leading-relaxed">
                        <Shield className="w-4 h-4 text-[#3D6B42] shrink-0 mt-0.5" />
                        <span>
                            Reviewers only have permission to view scanned skin images and either approve or reject the AI recommendations. They cannot view other reviewers, participant credentials, or admin settings.
                        </span>
                    </div>
                </div>

                {/* Right Card: Active Reviewers Table */}
                <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5DDD2] p-6 shadow-xs flex flex-col gap-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#F0EAE2]">
                        <div>
                            <h2 className="font-serif text-lg font-normal text-[#1C1614] m-0">Active Reviewers ({reviewers.length})</h2>
                            <p className="text-[11px] text-[#7A6F68] m-0">Authorized clinical evaluation tokens</p>
                        </div>
                        <div className="relative w-full sm:w-56">
                            <Search className="w-3.5 h-3.5 text-[#8A7F77] absolute left-3 top-2.5" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search reviewer..."
                                className="w-full bg-[#FAF8F5] border border-[#E2D9CE] rounded-xl pl-8 pr-3 py-1.5 text-xs font-sans focus:outline-none"
                            />
                        </div>
                    </div>

                    {isLoading ? (
                        <div className="py-12 text-center text-xs font-mono text-[#8A7F77]">Loading reviewers...</div>
                    ) : filtered.length === 0 ? (
                        <div className="py-12 text-center text-xs font-mono text-[#8A7F77]">No reviewers found. Create one above!</div>
                    ) : (
                        <div className="flex flex-col divide-y divide-[#F0EAE2]">
                            {filtered.map((r) => {
                                const reviewerUrl = `${origin || 'http://localhost:3001'}/review?token=${r.token}`;
                                const isCopied = copiedToken === r.token;

                                return (
                                    <div key={r.id} className="py-4 flex flex-col gap-2.5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-xs text-[#1C1614]">{r.name}</span>
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA]">
                                                        {r.title}
                                                    </span>
                                                </div>
                                                {r.email && (
                                                    <div className="text-[11px] text-[#7A6F68]">{r.email}</div>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleDeleteReviewer(r.id)}
                                                className="text-[#8A7F77] hover:text-red-600 p-1.5 transition-colors"
                                                title="Revoke access"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>

                                        {/* Link bar */}
                                        <div className="flex items-center gap-2 bg-[#FAF8F5] border border-[#E5DDD2] rounded-xl p-2">
                                            <span className="text-[10px] font-mono text-[#7A6F68] truncate flex-1 select-all">
                                                {reviewerUrl}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => copyReviewerLink(r.token)}
                                                className="px-3 py-1 rounded-lg bg-[#1C1614] text-white text-[10px] font-mono font-bold hover:bg-black transition-all flex items-center gap-1.5 shrink-0"
                                            >
                                                {isCopied ? (
                                                    <>
                                                        <Check className="w-3 h-3 text-emerald-400" />
                                                        <span>Copied!</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Copy className="w-3 h-3" />
                                                        <span>Copy link</span>
                                                    </>
                                                )}
                                            </button>
                                            <a
                                                href={reviewerUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="p-1 text-[#7A6F68] hover:text-[#1C1614]"
                                                title="Preview reviewer workbench"
                                            >
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </a>
                                        </div>

                                        <div className="flex items-center gap-4 text-[10px] font-mono text-[#8A7F77]">
                                            <span className="flex items-center gap-1">
                                                <CheckCircle2 className="w-3 h-3 text-[#3D6B42]" />
                                                <span>{r.reviewsCount || 0} reviews completed</span>
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                <span>Created {new Date(r.createdAt).toLocaleDateString()}</span>
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
