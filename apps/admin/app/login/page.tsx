'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Lock, Eye, EyeOff, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

export default function AdminLoginPage() {
    const router = useRouter();
    const [passcode, setPasscode] = useState('');
    const [showPasscode, setShowPasscode] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        if (!passcode.trim()) {
            setError('Please enter the admin access key');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ passcode: passcode.trim() }),
            });

            const data = await res.json();
            if (!res.ok) {
                setError(data.error || 'Access denied');
                setIsLoading(false);
                return;
            }

            // Redirect to admin overview
            router.push('/');
            router.refresh();
        } catch (err: any) {
            setError('Connection error. Please try again.');
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden text-[#1C1614]">
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#E89A7F]/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#3D6B42]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="w-full max-w-md relative z-10">
                {/* Branding Header */}
                <div className="text-center mb-8 flex flex-col items-center">
                    <div className="mb-4">
                        <Image
                            src="/images/shynne-logo.png"
                            alt="SHYNNE"
                            width={160}
                            height={59}
                            className="h-10 sm:h-11 w-auto object-contain"
                            priority
                            unoptimized
                        />
                    </div>
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1C1614]/5 border border-[#1C1614]/10 mb-3 text-xs font-mono uppercase tracking-widest text-[#1C1614]/80">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#3D6B42]" />
                        <span>Clinical Admin Portal</span>
                    </div>
                    <p className="text-sm text-[#1C1614]/60 font-sans max-w-sm mx-auto">
                        Restricted administrative access. Enter your clinical passkey to access study records and model evaluations.
                    </p>
                </div>

                {/* Login Card */}
                <div className="bg-white/80 backdrop-blur-md rounded-2xl border border-[#1C1614]/10 p-7 sm:p-8 shadow-[0_12px_40px_rgba(28,22,20,0.06)]">
                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="block text-xs font-mono uppercase tracking-wider text-[#1C1614]/70 mb-2">
                                Admin Passcode
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#1C1614]/40">
                                    <Lock className="w-4 h-4" />
                                </div>
                                <input
                                    type={showPasscode ? 'text' : 'password'}
                                    value={passcode}
                                    onChange={(e) => setPasscode(e.target.value)}
                                    placeholder="Enter clinical passkey..."
                                    className="w-full pl-10 pr-10 py-3 bg-[#FAF8F5] border border-[#1C1614]/15 rounded-xl text-sm font-sans focus:outline-none focus:border-[#1C1614] focus:ring-1 focus:ring-[#1C1614] transition-all"
                                    autoFocus
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPasscode(!showPasscode)}
                                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#1C1614]/40 hover:text-[#1C1614] transition-colors"
                                >
                                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-red-50/80 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                                <span>{error}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3.5 bg-[#1C1614] text-[#FAF8F5] hover:bg-[#1C1614]/90 rounded-xl text-sm font-medium tracking-wide flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.99] disabled:opacity-50"
                        >
                            {isLoading ? (
                                <span className="inline-flex items-center gap-2 text-xs uppercase tracking-wider">
                                    <span className="w-3.5 h-3.5 border-2 border-[#FAF8F5] border-t-transparent rounded-full animate-spin" />
                                    Authenticating...
                                </span>
                            ) : (
                                <>
                                    <span>Enter Admin Workbench</span>
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 pt-5 border-t border-[#1C1614]/5 text-center">
                        <p className="text-xs text-[#1C1614]/40 font-mono">
                            Device sessions remain active for 7 days.
                        </p>
                    </div>
                </div>

                {/* Footer Note */}
                <div className="mt-8 text-center text-xs text-[#1C1614]/40 flex items-center justify-center gap-1.5 font-mono">
                    <Sparkles className="w-3.5 h-3.5 text-[#E89A7F]" />
                    <span>SHYNNE Studio • Clinical Skin Intelligence Platform</span>
                </div>
            </div>
        </div>
    );
}
