import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
import { Sparkles, Users, Database, Layers, ArrowUpRight, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
    title: 'SHYNNE Admin | Clinical Operations & AI Training Hub',
    description: 'Ground-truth annotation, dataset orchestration, and trainee link management for SHYNNE AI.',
};

export default function AdminRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-[#181312] text-[#f8f1e8] antialiased">
                {/* Admin Shell Header */}
                <header className="border-b border-white/10 bg-[#231a18]/90 backdrop-blur-md px-6 py-3.5 sticky top-0 z-50 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
                        {/* Logo & Platform Name */}
                        <Link href="/" className="flex items-center gap-2.5 text-white no-underline group">
                            <span className="font-serif text-lg tracking-wider font-semibold text-white">SHYNNE</span>
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--color-peach)]/20 text-[var(--color-peach)] border border-[var(--color-peach)]/30 font-bold uppercase">
                                Admin Hub
                            </span>
                        </Link>

                        {/* Top Navigation Links */}
                        <nav className="hidden md:flex items-center gap-1 text-xs font-mono">
                            <Link
                                href="/"
                                className="px-3 py-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-all"
                            >
                                Overview
                            </Link>
                            <Link
                                href="/training-studio"
                                className="px-3 py-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
                            >
                                <Sparkles className="w-3.5 h-3.5 text-[var(--color-peach)]" />
                                <span>Training Studio</span>
                            </Link>
                            <Link
                                href="/trainees"
                                className="px-3 py-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
                            >
                                <Users className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Trainee Invites & Sessions</span>
                            </Link>
                            <Link
                                href="/products"
                                className="px-3 py-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1.5"
                            >
                                <Database className="w-3.5 h-3.5 text-amber-400" />
                                <span>Product Ingestion</span>
                            </Link>
                        </nav>
                    </div>

                    {/* Environment Pill & Public Web Link */}
                    <div className="flex items-center gap-3">
                        <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/25">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span>Clinical Ground-Truth DB Live</span>
                        </div>
                        <a
                            href="http://localhost:3000"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-mono text-white/60 hover:text-white bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 transition-all"
                        >
                            <span>Open Web App</span>
                            <ArrowUpRight className="w-3 h-3" />
                        </a>
                    </div>
                </header>

                {/* Main Viewport Container */}
                <main>{children}</main>
            </body>
        </html>
    );
}

