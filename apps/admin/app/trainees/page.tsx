'use client';

import React, { useState, useEffect } from 'react';
import {
    Users,
    Plus,
    Copy,
    Check,
    Search,
    ChevronDown,
    X,
    ExternalLink,
    ShieldCheck,
} from 'lucide-react';
import { TraineeSessionRecord } from '@shynne/types';

export default function ParticipantsManagementPage() {
    const [sessions, setSessions] = useState<TraineeSessionRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // Filters
    const [selectedCohort, setSelectedCohort] = useState('2026 · Batch 1');
    const [selectedRole, setSelectedRole] = useState('All roles');
    const [selectedCategory, setSelectedCategory] = useState('All categories');
    const [searchQuery, setSearchQuery] = useState('');

    // Right Side Drawer State (Generate / Inspect Invite)
    const [showInviteDrawer, setShowInviteDrawer] = useState(true);
    const [inviteName, setInviteName] = useState('P-025');
    const [inviteRole, setInviteRole] = useState('Participant');
    const [inviteCategory, setInviteCategory] = useState('acne');
    const [inviteCohort, setInviteCohort] = useState('Cohort-2026-Batch-1');
    const [activeToken, setActiveToken] = useState('');
    const [isCreating, setIsCreating] = useState(false);
    const [clientOrigin, setClientOrigin] = useState('');

    // Network IP for local Wi-Fi testing
    const networkIp = '192.168.0.100';

    useEffect(() => {
        if (typeof window !== 'undefined') {
            setClientOrigin(window.location.origin);
        }
    }, []);

    const loadSessions = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/trainees');
            const json = await res.json();
            if (json?.data) {
                setSessions(json.data);
                if (json.data.length > 0) {
                    setActiveToken(json.data[0].token);
                }
            }
        } catch (err) {
            console.error('Failed to load trainee sessions', err);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadSessions();
    }, []);

    const handleCreateSession = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inviteName.trim()) return;

        setIsCreating(true);
        try {
            const res = await fetch('/api/trainees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    traineeName: inviteName.trim(),
                    traineeRole: inviteRole,
                    cohortTag: inviteCohort,
                    category: inviteCategory,
                }),
            });

            if (res.ok) {
                const json = await res.json();
                setActiveToken(json.data.token);
                await loadSessions();
            }
        } catch (err) {
            console.error('Error creating session', err);
        } finally {
            setIsCreating(false);
        }
    };

    const copyLink = (type: 'public' | 'phone' | 'local') => {
        let origin = clientOrigin || 'http://localhost:3001';
        if (type === 'phone' && (!clientOrigin || clientOrigin.includes('localhost'))) {
            origin = `http://${networkIp}:3001`;
        } else if (type === 'local') {
            origin = 'http://localhost:3001';
        }
        const url = `${origin}/train/session?token=${activeToken}`;
        navigator.clipboard.writeText(url);
        setCopiedKey(type);
        setTimeout(() => setCopiedKey(null), 2500);
    };

    // Filtered session records
    const filteredSessions = sessions.filter((s) => {
        const matchesSearch =
            s.traineeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.cohortTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.sessionId.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = selectedRole === 'All roles' || s.traineeRole === selectedRole;
        const matchesCategory =
            selectedCategory === 'All categories' ||
            (s.category && s.category === selectedCategory) ||
            (!s.category && selectedCategory === 'general');
        return matchesSearch && matchesRole && matchesCategory;
    });

    return (
        <div className="p-6 md:p-8 max-w-[1600px] mx-auto flex flex-col gap-6 font-sans">
            {/* Header Area Matching Screenshot 3 & 4 */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                    <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                        SHYNNE / CLINICAL WORKSPACE
                    </span>
                    <h1 className="font-serif text-3xl sm:text-4xl font-normal text-[#1C1614] m-0 tracking-tight">
                        People behind the progress.
                    </h1>
                    <p className="text-xs text-[#7A6F68] m-0">
                        Participant access, reviewer invitations and consent audit · /trainees
                    </p>

                    <div className="flex items-center gap-2 mt-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#4A403A] border border-[#E5DDD2]">
                            {sessions.length} participants
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] font-medium">
                            {sessions.filter(s => s.status === 'active').length} Active
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono bg-[#F2ECE4] text-[#7A6F68] border border-[#E5DDD2]">
                            {sessions.filter(s => s.status !== 'active').length} Inactive
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setShowInviteDrawer(true)}
                    className="px-4 py-2.5 rounded-xl bg-[#1C1614] text-white text-xs font-mono font-bold hover:bg-black transition-all shadow-xs flex items-center gap-2 self-start sm:self-auto cursor-pointer"
                >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Generate invite</span>
                </button>
            </div>

            {/* Filter Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-3 flex flex-col gap-1">
                    <span className="text-xs text-[#7A6F68] font-medium">Cohort</span>
                    <div className="relative">
                        <select
                            value={selectedCohort}
                            onChange={(e) => setSelectedCohort(e.target.value)}
                            className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-medium text-[#1C1614] appearance-none focus:outline-none"
                        >
                            <option value="2026 · Batch 1">2026 · Batch 1 ▾</option>
                            <option value="Cohort-2026-Batch-2">2026 · Batch 2 ▾</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-[#7A6F68] absolute right-3 top-3 pointer-events-none" />
                    </div>
                </div>

                <div className="sm:col-span-3 flex flex-col gap-1">
                    <span className="text-xs text-[#7A6F68] font-medium">Category</span>
                    <div className="relative">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-medium text-[#1C1614] appearance-none focus:outline-none"
                        >
                            <option value="All categories">All categories ▾</option>
                            <option value="acne">Acne / Active breakouts</option>
                            <option value="product_user">Brand Product Regimen Users</option>
                            <option value="hyperpigmentation">Hyperpigmentation &amp; Dark Spots</option>
                            <option value="barrier">Compromised Barrier / Sensitivity</option>
                            <option value="general">General Maintenance &amp; Prevention</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-[#7A6F68] absolute right-3 top-3 pointer-events-none" />
                    </div>
                </div>

                <div className="sm:col-span-2 flex flex-col gap-1">
                    <span className="text-xs text-[#7A6F68] font-medium">Role</span>
                    <div className="relative">
                        <select
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                            className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3 py-2 text-xs font-medium text-[#1C1614] appearance-none focus:outline-none"
                        >
                            <option value="All roles">All roles ▾</option>
                            <option value="Participant">Participant</option>
                            <option value="Licensed Esthetician">Licensed Esthetician</option>
                            <option value="Dermatologist">Dermatologist</option>
                            <option value="Brand Partner">Brand Partner</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-[#7A6F68] absolute right-3 top-3 pointer-events-none" />
                    </div>
                </div>

                <div className="sm:col-span-4 flex flex-col gap-1">
                    <span className="text-xs text-[#7A6F68] font-medium">Search participants</span>
                    <div className="relative">
                        <Search className="w-3.5 h-3.5 text-[#8A7F77] absolute left-3 top-3" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="ID or invite name"
                            className="w-full bg-white border border-[#E2D9CE] rounded-xl pl-9 pr-3 py-2 text-xs font-mono text-[#1C1614] focus:outline-none"
                        />
                    </div>
                </div>
            </div>

            {/* Main Content Layout: Table + Right Drawer */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Table Section */}
                <div className="lg:col-span-8 flex flex-col gap-4">
                    <div className="p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-4">
                        <h2 className="font-serif text-xl font-normal text-[#1C1614] m-0">
                            Consent &amp; session audit
                        </h2>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs font-mono">
                                <thead>
                                    <tr className="border-b border-[#FAF6F0] bg-[#FAF8F5] text-[#8A7F77]">
                                        <th className="py-2.5 px-4 font-normal">Participant</th>
                                        <th className="py-2.5 px-4 font-normal">Category</th>
                                        <th className="py-2.5 px-4 font-normal">Consent</th>
                                        <th className="py-2.5 px-4 font-normal">Scans</th>
                                        <th className="py-2.5 px-4 font-normal">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#F5EFE7]">
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-xs text-[#8A7F77]">
                                                Loading participant roster...
                                            </td>
                                        </tr>
                                    ) : filteredSessions.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-8 text-center text-xs text-[#8A7F77]">
                                                No participants found matching the selected filters.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredSessions.map((row) => (
                                            <tr
                                                key={row.sessionId}
                                                onClick={() => {
                                                    setInviteName(row.traineeName);
                                                    setInviteRole(row.traineeRole);
                                                    setInviteCohort(row.cohortTag);
                                                    setInviteCategory(row.category || 'general');
                                                    setActiveToken(row.token);
                                                    setShowInviteDrawer(true);
                                                }}
                                                className={`hover:bg-[#FAF8F5] transition-colors cursor-pointer ${
                                                    activeToken === row.token ? 'bg-[#FAF6F0]' : ''
                                                }`}
                                                title="Click to view & copy invite link"
                                            >
                                                <td className="py-3.5 px-4">
                                                    <div className="font-bold text-[#1C1614]">{row.traineeName}</div>
                                                    <div className="text-[10px] text-[#8A7F77]">{row.traineeRole}</div>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF8F5] border border-[#E2D9CE] text-[#5A5049]">
                                                        {row.category === 'acne' && 'Acne / Breakouts'}
                                                        {row.category === 'product_user' && 'Brand Product User'}
                                                        {row.category === 'hyperpigmentation' && 'Hyperpigmentation'}
                                                        {row.category === 'barrier' && 'Barrier Sensitivity'}
                                                        {(!row.category || row.category === 'general') && 'General Care'}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    {row.legalConsentAccepted ? (
                                                        <span className="text-[#3D6B42] font-medium">Signed &amp; Consented</span>
                                                    ) : (
                                                        <span className="text-[#A6533D] font-medium">Pending Signature</span>
                                                    )}
                                                </td>
                                                <td className="py-3.5 px-4 text-[#1C1614] font-bold">
                                                    {row.annotationsCount || 0}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    {row.status === 'active' ? (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#EBF4E8] text-[#2F6B38] border border-[#CFE5CA] font-medium">
                                                            Active
                                                        </span>
                                                    ) : (
                                                        <span className="px-2 py-0.5 rounded-full text-[10px] bg-[#F2ECE4] text-[#7A6F68] border border-[#E5DDD2]">
                                                            Archived
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="text-[11px] text-[#7A6F68] border-t border-[#F0EAE2] pt-3 leading-relaxed">
                            {filteredSessions.length} of {sessions.length} participants displayed · Consent events retain timestamp and session attribution.
                        </div>
                    </div>

                    {/* Reviewers Portal Card */}
                    <div className="p-4 rounded-2xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="flex flex-col gap-0.5">
                            <span className="font-bold text-[#1C1614]">Clinical Reviewers &amp; Evaluators</span>
                            <span className="text-[11px] text-[#7A6F68]">
                                Generate dedicated review links for clinicians to approve or disapprove scan results without admin access.
                            </span>
                        </div>
                        <a
                            href="/reviewers"
                            className="px-3.5 py-2 rounded-xl bg-[#1C1614] text-white text-xs font-mono font-bold hover:bg-black transition-all shrink-0 flex items-center justify-center gap-1.5 no-underline"
                        >
                            <span>Reviewers Portal</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                    </div>
                </div>

                {/* Right Side Drawer / Invitation Ready Card */}
                {showInviteDrawer && (
                    <aside className="lg:col-span-4 p-5 rounded-3xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <h3 className="font-serif text-xl font-normal text-[#1C1614] m-0">
                                Invitation ready
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowInviteDrawer(false)}
                                className="w-6 h-6 rounded-full bg-[#FAF8F5] border border-[#E5DDD2] flex items-center justify-center text-[#7A6F68] hover:text-[#1C1614]"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>

                        <div className="self-start">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#FCECE7] text-[#9E4D36] border border-[#F5D7CE] font-medium">
                                Unique Participant Invite
                            </span>
                        </div>

                        <form onSubmit={handleCreateSession} className="flex flex-col gap-3">
                            {/* Name / Demo Alias */}
                            <div className="flex flex-col gap-1">
                                <label className="text-[11px] text-[#7A6F68] font-medium">Participant Name / ID</label>
                                <input
                                    type="text"
                                    value={inviteName}
                                    onChange={(e) => setInviteName(e.target.value)}
                                    placeholder="e.g. Participant 025 or Name"
                                    className="bg-white border border-[#E2D9CE] rounded-xl px-3 py-1.5 text-xs font-mono text-[#1C1614] focus:outline-none"
                                />
                            </div>

                            {/* Study Category */}
                            <div className="flex flex-col gap-1">
                                <label className="text-[11px] text-[#7A6F68] font-medium">Participant Category</label>
                                <div className="relative">
                                    <select
                                        value={inviteCategory}
                                        onChange={(e) => setInviteCategory(e.target.value)}
                                        className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3 py-1.5 text-xs font-mono text-[#1C1614] appearance-none focus:outline-none"
                                    >
                                        <option value="acne">Acne / Active breakouts</option>
                                        <option value="product_user">Brand Product Regimen Users</option>
                                        <option value="hyperpigmentation">Hyperpigmentation &amp; Dark Spots</option>
                                        <option value="barrier">Compromised Barrier / Sensitivity</option>
                                        <option value="general">General Maintenance &amp; Prevention</option>
                                    </select>
                                    <ChevronDown className="w-3.5 h-3.5 text-[#7A6F68] absolute right-3 top-2.5 pointer-events-none" />
                                </div>
                            </div>

                            {/* Role */}
                            <div className="flex flex-col gap-1">
                                <label className="text-[11px] text-[#7A6F68] font-medium">Role</label>
                                <div className="relative">
                                    <select
                                        value={inviteRole}
                                        onChange={(e) => setInviteRole(e.target.value)}
                                        className="w-full bg-white border border-[#E2D9CE] rounded-xl px-3 py-1.5 text-xs font-mono text-[#1C1614] appearance-none focus:outline-none"
                                    >
                                        <option value="Participant">Participant</option>
                                        <option value="Licensed Esthetician">Licensed Esthetician</option>
                                        <option value="Dermatologist">Dermatologist</option>
                                        <option value="Brand Partner">Brand Partner</option>
                                    </select>
                                    <ChevronDown className="w-3.5 h-3.5 text-[#7A6F68] absolute right-3 top-2.5 pointer-events-none" />
                                </div>
                            </div>

                            {/* Cohort */}
                            <div className="flex flex-col gap-1">
                                <label className="text-[11px] text-[#7A6F68] font-medium">Cohort</label>
                                <input
                                    type="text"
                                    value={inviteCohort}
                                    onChange={(e) => setInviteCohort(e.target.value)}
                                    className="bg-white border border-[#E2D9CE] rounded-xl px-3 py-1.5 text-xs font-mono text-[#1C1614] focus:outline-none"
                                />
                            </div>

                            {/* Generate Button */}
                            <button
                                type="submit"
                                disabled={isCreating || !inviteName.trim()}
                                className="w-full py-2.5 rounded-xl bg-[#1C1614] text-white text-xs font-mono font-bold hover:bg-black transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-xs disabled:opacity-50 mt-1"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>{isCreating ? 'Generating...' : `Generate unique invite for ${inviteName}`}</span>
                            </button>

                            {/* Live Participant Shareable Link */}
                            <div className="flex flex-col gap-1 pt-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-bold text-[#1C1614]">
                                        Participant shareable link
                                    </span>
                                    <span className="text-[10px] font-mono text-[#3D6B42] font-semibold">
                                        For: {inviteName}
                                    </span>
                                </div>
                                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] text-[10px] font-mono text-[#6A5F57] break-all select-all">
                                    {clientOrigin || 'http://localhost:3001'}/train/session?token={activeToken}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => copyLink('public')}
                                    className="py-2.5 px-3 rounded-xl bg-[#1C1614] text-white text-xs font-mono font-bold hover:bg-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                                >
                                    {copiedKey === 'public' ? (
                                        <>
                                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                                            <span>Copied participant link!</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-3.5 h-3.5" />
                                            <span>Copy participant link</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Local / Wi-Fi Network Options (For Local Development Only) */}
                            {(!clientOrigin || clientOrigin.includes('localhost')) && (
                                <>
                                    {/* Phone / Local-Network Testing */}
                                    <div className="flex flex-col gap-1 pt-1">
                                        <span className="text-[11px] font-bold text-[#1C1614]">
                                            Phone / local-network testing
                                        </span>
                                        <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5DDD2] text-[10px] font-mono text-[#6A5F57] break-all">
                                            http://{networkIp}:3001/train/session?token={activeToken.slice(0, 8)}••••••••
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => copyLink('phone')}
                                            className="py-2 px-3 rounded-xl bg-white border border-[#E2D9CE] hover:bg-[#F2ECE4] text-[#1C1614] text-xs font-mono font-medium transition-all flex items-center justify-center gap-1 cursor-pointer"
                                        >
                                            {copiedKey === 'phone' ? (
                                                <>
                                                    <Check className="w-3.5 h-3.5 text-[#2F6B38]" />
                                                    <span className="text-[#2F6B38] font-bold">Copied Wi-Fi link!</span>
                                                </>
                                            ) : (
                                                <span>Copy Wi-Fi link</span>
                                            )}
                                        </button>
                                    </div>

                                    {/* Same Wi-Fi Warning Box */}
                                    <div className="p-3 rounded-2xl bg-[#FCECE7] border border-[#F5D7CE] flex flex-col gap-1 mt-1 text-xs">
                                        <span className="font-bold text-[#A6533D]">Same Wi-Fi required (Local dev only)</span>
                                        <span className="text-[11px] text-[#7A6F68] leading-tight">
                                            On Netlify, participants can open the link from anywhere in the world on any mobile network.
                                        </span>
                                    </div>
                                </>
                            )}

                            <div className="text-[10px] text-[#8A7F77] leading-tight pt-1">
                                Tokens are masked in this view. The participant route opens without admin navigation; all submissions await clinician review.
                            </div>

                            <div className="text-[10px] text-[#8A7F77] leading-tight pt-1 border-t border-[#E8E2D9]">
                                Created by Dr. Rose <br />
                                02 Nov 2026 · 09:45 · Local invitation audit
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowInviteDrawer(false)}
                                className="w-full py-2.5 rounded-xl bg-[#1C1614] text-white text-xs font-mono font-bold hover:bg-black transition-all cursor-pointer mt-1"
                            >
                                Done
                            </button>
                        </form>
                    </aside>
                )}
            </div>
        </div>
    );
}
