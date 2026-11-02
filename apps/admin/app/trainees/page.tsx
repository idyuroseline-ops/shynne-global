'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    Users,
    Plus,
    Copy,
    Check,
    AlertCircle,
    ShieldCheck,
    CheckCircle2,
    XCircle,
    RefreshCw,
    Share2,
    ExternalLink,
} from 'lucide-react';
import { TraineeSessionRecord } from '@shynne/types';

export default function TraineesManagementPage() {
    const [sessions, setSessions] = useState<TraineeSessionRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [copiedToken, setCopiedToken] = useState<string | null>(null);

    // Form inputs
    const [traineeName, setTraineeName] = useState('');
    const [traineeRole, setTraineeRole] = useState('Licensed Esthetician');
    const [cohortTag, setCohortTag] = useState('Cohort-2026-Batch-1');
    const [isCreating, setIsCreating] = useState(false);
    const [createSuccessMessage, setCreateSuccessMessage] = useState<string | null>(null);

    const loadSessions = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/trainees');
            const json = await res.json();
            if (json?.data) {
                setSessions(json.data);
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
        if (!traineeName.trim()) return;

        setIsCreating(true);
        setCreateSuccessMessage(null);

        try {
            const res = await fetch('/api/trainees', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    traineeName: traineeName.trim(),
                    traineeRole,
                    cohortTag,
                }),
            });

            if (res.ok) {
                const json = await res.json();
                setCreateSuccessMessage(`Generated session for ${json.data.traineeName}!`);
                setTraineeName('');
                await loadSessions();
            }
        } catch (err) {
            console.error('Error creating session', err);
        } finally {
            setIsCreating(false);
            setTimeout(() => setCreateSuccessMessage(null), 4000);
        }
    };

    const handleEndSession = async (sessionId: string) => {
        if (!confirm('Are you sure you want to end this trainee session? The link will be closed and annotations committed.')) return;

        try {
            const res = await fetch(`/api/trainees/${sessionId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'end_session' }),
            });

            if (res.ok) {
                await loadSessions();
            }
        } catch (err) {
            console.error('Failed to end session', err);
        }
    };

    const [networkIp, setNetworkIp] = useState('192.168.0.100');

    const copyShareableLink = (token: string, mode: 'network' | 'local' = 'network') => {
        const origin = mode === 'network' && networkIp ? `http://${networkIp}:3001` : window.location.origin;
        const url = `${origin}/train/session?token=${token}`;
        navigator.clipboard.writeText(url);
        setCopiedToken(`${token}_${mode}`);
        setTimeout(() => setCopiedToken(null), 2500);
    };

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto flex flex-col gap-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-serif text-white tracking-wide m-0">
                        Trainee Sessions & Clinical Invites
                    </h1>
                    <p className="text-sm font-sans text-white/60 mt-1 m-0">
                        Generate persistent invite links for estheticians & clinicians, enforce data consent waivers, and audit session evaluations.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadSessions}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-mono border border-white/10 transition-all self-start sm:self-auto"
                >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Refresh</span>
                </button>
            </div>

            {/* Create Session Form Card */}
            <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-5">
                <div className="flex items-center gap-2">
                    <Share2 className="w-4 h-4 text-[var(--color-peach)]" />
                    <h2 className="text-base font-serif text-white m-0">Generate Shareable Trainee Link</h2>
                </div>

                <form onSubmit={handleCreateSession} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-mono uppercase text-white/60">Trainee / Evaluator Name</label>
                        <input
                            type="text"
                            required
                            value={traineeName}
                            onChange={(e) => setTraineeName(e.target.value)}
                            placeholder="e.g. Dr. Rose or Esthetician Sarah"
                            className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-mono uppercase text-white/60">Professional Role</label>
                        <select
                            value={traineeRole}
                            onChange={(e) => setTraineeRole(e.target.value)}
                            className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                        >
                            <option value="Licensed Esthetician">Licensed Esthetician</option>
                            <option value="Dermatologist">Dermatologist</option>
                            <option value="Clinical Reviewer">Clinical Reviewer</option>
                            <option value="Brand Partner Evaluator">Brand Partner Evaluator</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-mono uppercase text-white/60">Cohort Tag</label>
                        <input
                            type="text"
                            value={cohortTag}
                            onChange={(e) => setCohortTag(e.target.value)}
                            placeholder="Cohort-Batch-1"
                            className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isCreating}
                        className="py-2.5 px-4 rounded-xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:opacity-50"
                    >
                        {isCreating ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>Generate Invite Link</span>
                    </button>
                </form>

                {createSuccessMessage && (
                    <p className="text-xs font-mono text-[var(--color-sage)] mt-1 m-0">{createSuccessMessage}</p>
                )}
            </div>

            {/* Sessions Table */}
            <div className="p-6 rounded-3xl bg-[#231a18] border border-white/10 flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h2 className="text-base font-serif text-white m-0">
                        Active & Completed Sessions ({sessions.length})
                    </h2>
                    <span className="text-[11px] font-mono text-[var(--color-peach)]/90">
                        💡 Use &quot;📱 Phone Link&quot; to test on any phone on your Wi-Fi
                    </span>
                </div>

                {isLoading ? (
                    <div className="py-8 text-center text-xs font-mono text-white/40">Loading trainee sessions...</div>
                ) : sessions.length === 0 ? (
                    <div className="py-8 text-center text-xs font-mono text-white/40">
                        No trainee sessions created yet. Use the form above to generate your first invite link.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs font-mono">
                            <thead>
                                <tr className="border-b border-white/10 text-white/50">
                                    <th className="py-2.5 px-3">Trainee</th>
                                    <th className="py-2.5 px-3">Role</th>
                                    <th className="py-2.5 px-3">Cohort</th>
                                    <th className="py-2.5 px-3">Legal Consent</th>
                                    <th className="py-2.5 px-3">Status</th>
                                    <th className="py-2.5 px-3">Shareable Link</th>
                                    <th className="py-2.5 px-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {sessions.map((s) => (
                                    <tr key={s.sessionId} className="hover:bg-white/5 transition-colors">
                                        <td className="py-3 px-3 text-white font-bold">{s.traineeName}</td>
                                        <td className="py-3 px-3 text-white/80">{s.traineeRole}</td>
                                        <td className="py-3 px-3 text-[var(--color-peach)]">{s.cohortTag}</td>
                                        <td className="py-3 px-3">
                                            {s.legalConsentAccepted ? (
                                                <span className="inline-flex items-center gap-1 text-[var(--color-sage)] bg-[var(--color-forest)]/30 px-2 py-0.5 rounded-full border border-[var(--color-sage)]/30 text-[10px]">
                                                    <ShieldCheck className="w-3 h-3" />
                                                    <span>Signed & Consented</span>
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-[var(--color-peach)] bg-[var(--color-peach)]/10 px-2 py-0.5 rounded-full border border-[var(--color-peach)]/20 text-[10px]">
                                                    <AlertCircle className="w-3 h-3" />
                                                    <span>Pending Signature</span>
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3 px-3">
                                            {s.status === 'active' ? (
                                                <span className="inline-flex items-center gap-1 text-[var(--color-sage)]">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-sage)] animate-pulse" />
                                                    <span>Active</span>
                                                </span>
                                            ) : (
                                                <span className="text-white/40">Completed</span>
                                            )}
                                        </td>
                                        <td className="py-3 px-3">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => copyShareableLink(s.token, 'network')}
                                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--color-peach)]/15 hover:bg-[var(--color-peach)]/25 text-[var(--color-peach)] border border-[var(--color-peach)]/30 text-[11px] transition-all cursor-pointer font-bold"
                                                    title="Use this link on phones/tablets on the same Wi-Fi network"
                                                >
                                                    {copiedToken === `${s.token}_network` ? (
                                                        <>
                                                            <Check className="w-3 h-3 text-[var(--color-sage)]" />
                                                            <span className="text-[var(--color-sage)]">Copied Wi-Fi Link!</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Copy className="w-3 h-3" />
                                                            <span>📱 Phone Link</span>
                                                        </>
                                                    )}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => copyShareableLink(s.token, 'local')}
                                                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 text-[10px] transition-all cursor-pointer"
                                                    title="Use this link when testing on this computer"
                                                >
                                                    {copiedToken === `${s.token}_local` ? (
                                                        <span className="text-[var(--color-sage)]">Copied!</span>
                                                    ) : (
                                                        <span>💻 Local</span>
                                                    )}
                                                </button>
                                                <a
                                                    href={`/train/session?token=${s.token}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-1 rounded text-white/40 hover:text-white"
                                                    title="Preview Participant Portal"
                                                >
                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                </a>
                                            </div>
                                        </td>
                                        <td className="py-3 px-3 text-right">
                                            {s.status === 'active' ? (
                                                <button
                                                    type="button"
                                                    onClick={() => handleEndSession(s.sessionId)}
                                                    className="px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-[11px] border border-red-500/30 transition-all cursor-pointer"
                                                >
                                                    End Session
                                                </button>
                                            ) : (
                                                <span className="text-[10px] text-white/30 font-mono">Archived</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

