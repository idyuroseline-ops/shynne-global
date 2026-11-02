'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
    ShieldCheck,
    CheckCircle2,
    AlertCircle,
    ArrowRight,
    Lock,
    Sparkles,
    FileText,
} from 'lucide-react';
import { TraineeSessionRecord } from '@shynne/types';

function TraineeSessionContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [session, setSession] = useState<TraineeSessionRecord | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Consent Form State
    const [signerName, setSignerName] = useState('');
    const [hasAgreedTerms, setHasAgreedTerms] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!token) {
            setError('Missing invitation token. Please check your invite link.');
            setIsLoading(false);
            return;
        }

        // Fetch session status securely by token
        fetch(`/api/trainees?token=${encodeURIComponent(token)}`)
            .then((r) => r.json())
            .then((json) => {
                if (json?.data) {
                    setSession(json.data);
                    setSignerName(json.data.traineeName);
                } else {
                    setError('Invalid or expired invitation token.');
                }
            })
            .catch(() => {
                setError('Failed to verify trainee session.');
            })
            .finally(() => setIsLoading(false));
    }, [token]);

    const handleAcceptConsent = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!hasAgreedTerms || !session) return;

        setIsSubmitting(true);
        try {
            const res = await fetch(`/api/trainees/${session.sessionId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'accept_consent',
                    token: session.token,
                }),
            });

            if (res.ok) {
                const updated = await res.json();
                setSession(updated.data);
            }
        } catch (err) {
            console.error('Failed to submit consent', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center font-mono text-xs text-white/50">
                Verifying your clinical invite session...
            </div>
        );
    }

    if (error || !session) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6">
                <div className="max-w-md w-full p-6 rounded-3xl bg-[#231a18] border border-red-500/30 text-center flex flex-col items-center gap-3">
                    <AlertCircle className="w-8 h-8 text-red-400" />
                    <h2 className="text-base font-serif text-white m-0">Invitation Not Found</h2>
                    <p className="text-xs font-mono text-white/60 m-0">{error}</p>
                </div>
            </div>
        );
    }

    // Status: Completed or Revoked
    if (session.status !== 'active') {
        return (
            <div className="min-h-screen flex items-center justify-center p-6">
                <div className="max-w-md w-full p-8 rounded-3xl bg-[#231a18] border border-white/10 text-center flex flex-col items-center gap-4">
                    <Lock className="w-8 h-8 text-[var(--color-peach)]" />
                    <h2 className="text-lg font-serif text-white m-0">Session Concluded</h2>
                    <p className="text-xs font-mono text-white/60 m-0">
                        This clinical evaluation session ({session.cohortTag}) has ended. Thank you for your contributions to SHYNNE’s training pipeline.
                    </p>
                </div>
            </div>
        );
    }

    // Step 1: Legal Consent Waiver (Required before entering studio)
    if (!session.legalConsentAccepted) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 sm:p-8">
                <div className="max-w-2xl w-full p-6 sm:p-10 rounded-3xl bg-[#231a18] border border-white/15 shadow-2xl flex flex-col gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--color-sage)]/20 border border-[var(--color-sage)]/30 flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5 text-[var(--color-sage)]" />
                        </div>
                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-sage)] font-bold">
                                Confidential Clinical Review
                            </span>
                            <h1 className="text-xl sm:text-2xl font-serif text-white m-0">
                                AI Training & Data Consent Agreement
                            </h1>
                        </div>
                    </div>

                    <p className="text-xs font-sans text-white/70 leading-relaxed m-0">
                        Welcome, <strong className="text-white">{session.traineeName}</strong> ({session.traineeRole}). You have been invited to participate in ground-truth skin diagnosis calibration for cohort <strong className="text-[var(--color-peach)]">{session.cohortTag}</strong>.
                    </p>

                    {/* Legal Agreement Text Box */}
                    <div className="bg-black/50 border border-white/15 rounded-2xl p-4 text-[11px] font-mono text-white/80 max-h-56 overflow-y-auto space-y-3 leading-relaxed">
                        <p className="font-bold text-white m-0">1. GRANT OF LICENSE FOR AI MODEL TRAINING:</p>
                        <p className="m-0 text-white/70">
                            By clicking &ldquo;I Agree &amp; Enter Studio&rdquo;, you explicitly authorize SHYNNE and its research team to store, anonymize, and utilize all uploaded facial scans, spatial bounding box annotations, clinical notes, and skin diagnoses for training, fine-tuning, and evaluating proprietary computer vision and machine learning models.
                        </p>

                        <p className="font-bold text-white m-0">2. CLINICAL GROUND-TRUTH ACCURACY:</p>
                        <p className="m-0 text-white/70">
                            You acknowledge that your evaluations will serve as clinical ground-truth benchmark data for non-medical skin barrier guidance and pigmentary progress tracking algorithms.
                        </p>

                        <p className="font-bold text-white m-0">3. CONFIDENTIALITY & PRIVACY:</p>
                        <p className="m-0 text-white/70">
                            All patient/client scan images are treated with strict confidentiality. No personal identifiers are exported in public dataset splits (COCO/YOLO).
                        </p>
                    </div>

                    {/* Consent Form Form */}
                    <form onSubmit={handleAcceptConsent} className="flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-mono uppercase text-white/60">Digital Signature (Legal Name)</label>
                            <input
                                type="text"
                                required
                                value={signerName}
                                onChange={(e) => setSignerName(e.target.value)}
                                className="bg-black/60 border border-white/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-[var(--color-peach)]"
                            />
                        </div>

                        <label className="flex items-start gap-2.5 cursor-pointer text-xs font-mono text-white/80 select-none">
                            <input
                                type="checkbox"
                                required
                                checked={hasAgreedTerms}
                                onChange={(e) => setHasAgreedTerms(e.target.checked)}
                                className="mt-0.5 accent-[var(--color-peach)] rounded"
                            />
                            <span>
                                I hereby confirm that I have reviewed the clinical training agreement and consent to having my diagnostic feedback used to train SHYNNE&apos;s AI models.
                            </span>
                        </label>

                        <button
                            type="submit"
                            disabled={!hasAgreedTerms || isSubmitting}
                            className="mt-2 py-3 px-6 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                        >
                            <CheckCircle2 className="w-4 h-4 text-[var(--color-forest)]" />
                            <span>{isSubmitting ? 'Recording Consent...' : 'Sign & Enter Training Studio'}</span>
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    // Step 2: Unlocked Studio Portal
    return (
        <div className="min-h-screen flex items-center justify-center p-6">
            <div className="max-w-xl w-full p-8 rounded-3xl bg-[#231a18] border border-[var(--color-sage)]/30 text-center flex flex-col items-center gap-5 shadow-2xl">
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-sage)]/20 border border-[var(--color-sage)]/40 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-[var(--color-sage)]" />
                </div>

                <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--color-sage)] font-bold">
                        Authenticated &amp; Consented Evaluator
                    </span>
                    <h2 className="text-xl sm:text-2xl font-serif text-white mt-1 m-0">
                        Welcome to SHYNNE Studio, {session.traineeName}
                    </h2>
                    <p className="text-xs font-sans text-white/60 mt-2 m-0 leading-relaxed">
                        Your session ({session.cohortTag}) is active. Every annotation you save will be attributed to your clinical profile (<strong className="text-white">{session.traineeRole}</strong>).
                    </p>
                </div>

                <div className="w-full pt-2 flex flex-col sm:flex-row items-center gap-3">
                    <Link
                        href={`/training-studio?evaluator=${encodeURIComponent(session.traineeName)}&cohort=${encodeURIComponent(session.cohortTag)}`}
                        className="w-full py-3 rounded-2xl bg-white text-[#181312] font-mono text-xs font-bold hover:bg-[var(--color-action-accent)] transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                        <Sparkles className="w-4 h-4 text-[var(--color-peach)]" />
                        <span>Open Your Assigned Scans</span>
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default function TraineeSessionPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-white font-mono text-xs">Loading session...</div>}>
            <TraineeSessionContent />
        </Suspense>
    );
}

