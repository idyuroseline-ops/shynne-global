'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Sparkles,
    Users,
    Database,
    ArrowUpRight,
    Menu,
    X,
    Plus,
    Home,
} from 'lucide-react';

export function AdminNav() {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    // Completely isolate trainees from the admin navigation bar
    if (pathname?.startsWith('/train/')) {
        return null;
    }

    const navItems = [
        { href: '/', label: 'Overview', icon: Home },
        { href: '/training-studio', label: 'Training Studio', icon: Sparkles, badge: 'Face Labeling' },
        { href: '/trainees', label: 'Trainees & Invites', icon: Users, badge: 'Add Reviewers' },
        { href: '/products', label: 'Product Catalog', icon: Database, badge: 'Ingredients' },
    ];

    return (
        <header className="border-b border-white/10 bg-[#231a18]/95 backdrop-blur-md px-4 sm:px-6 py-3 sticky top-0 z-50">
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                    {/* Brand Logo */}
                    <Link href="/" className="flex items-center gap-2.5 text-white no-underline group">
                        <span className="font-serif text-lg tracking-wider font-semibold text-white">SHYNNE</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--color-peach)]/20 text-[var(--color-peach)] border border-[var(--color-peach)]/30 font-bold uppercase">
                            Admin Hub
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-1.5 text-xs font-mono">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                                        isActive
                                            ? 'bg-white text-[#181312] font-bold shadow-sm'
                                            : 'text-white/70 hover:text-white hover:bg-white/10'
                                    }`}
                                >
                                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[var(--color-peach)]' : 'text-white/60'}`} />
                                    <span>{item.label}</span>
                                    {item.badge && !isActive && (
                                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/10 text-white/50 uppercase">
                                            {item.badge}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Right Quick Controls */}
                <div className="flex items-center gap-2 sm:gap-3">
                    <Link
                        href="/trainees"
                        className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-peach)]/15 hover:bg-[var(--color-peach)]/25 text-[var(--color-peach)] border border-[var(--color-peach)]/30 text-xs font-mono font-medium transition-all"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Trainee</span>
                    </Link>

                    <div className="hidden xl:flex items-center gap-1.5 text-[10px] font-mono text-[var(--color-sage)] bg-[var(--color-forest)]/30 px-2.5 py-1 rounded-full border border-[var(--color-sage)]/25">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-sage)] animate-pulse" />
                        <span>Clinical DB Live</span>
                    </div>

                    <a
                        href="http://localhost:3000"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-mono text-white/60 hover:text-white bg-white/5 hover:bg-white/10 px-2.5 sm:px-3 py-1.5 rounded-xl border border-white/10 transition-all"
                        title="View consumer mirror camera app"
                    >
                        <span>Consumer App</span>
                        <ArrowUpRight className="w-3 h-3" />
                    </a>

                    {/* Mobile Menu Hamburger Toggle */}
                    <button
                        type="button"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="lg:hidden p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors"
                        aria-label="Toggle navigation menu"
                    >
                        {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {/* Mobile Dropdown Menu */}
            {mobileOpen && (
                <div className="lg:hidden mt-3 pt-3 border-t border-white/10 flex flex-col gap-1.5 animate-fade-in">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`px-3 py-2.5 rounded-xl text-xs font-mono flex items-center justify-between transition-all ${
                                    isActive
                                        ? 'bg-white text-[#181312] font-bold'
                                        : 'text-white/80 hover:bg-white/10'
                                }`}
                            >
                                <div className="flex items-center gap-2">
                                    <Icon className={`w-4 h-4 ${isActive ? 'text-[var(--color-peach)]' : 'text-white/60'}`} />
                                    <span>{item.label}</span>
                                </div>
                                {item.badge && (
                                    <span className={`text-[10px] px-2 py-0.5 rounded ${isActive ? 'bg-black/10 text-black/70' : 'bg-white/10 text-white/50'}`}>
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        );
                    })}

                    <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                        <Link
                            href="/trainees"
                            onClick={() => setMobileOpen(false)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--color-peach)] text-[#181312] font-mono text-xs font-bold w-full justify-center"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Add New Clinical Trainee</span>
                        </Link>
                    </div>
                </div>
            )}
        </header>
    );
}

