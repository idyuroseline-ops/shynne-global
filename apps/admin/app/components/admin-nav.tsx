'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutGrid,
    Sparkles,
    Users,
    FlaskConical,
    Menu,
    X,
} from 'lucide-react';

export function AdminSidebarAndHeader({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    // Isolate trainee participant portal from admin shell
    if (pathname?.startsWith('/train/')) {
        return <>{children}</>;
    }

    const navItems = [
        { href: '/', label: 'Overview', icon: LayoutGrid },
        { href: '/training-studio', label: 'Training studio', icon: Sparkles },
        { href: '/trainees', label: 'Participants', icon: Users },
        { href: '/products', label: 'Products', icon: FlaskConical },
    ];

    const getBreadcrumb = () => {
        if (pathname === '/training-studio') return 'Operations / Training studio';
        if (pathname === '/trainees') return 'Operations / Participants';
        if (pathname === '/products') return 'Operations / Products';
        return 'Operations / Overview';
    };

    return (
        <div className="min-h-screen bg-[#FAF8F5] text-[#1C1614] flex flex-col md:flex-row antialiased">
            {/* Desktop Left Sidebar */}
            <aside className="w-64 bg-[#F8F4EE] border-r border-[#EBE3D8] flex flex-col justify-between p-5 flex-shrink-0 min-h-screen hidden md:flex">
                <div className="flex flex-col gap-6">
                    {/* Brand Logo */}
                    <div>
                        <Link href="/" className="font-serif text-xl tracking-wider font-semibold text-[#1C1614] no-underline block">
                            SHYNNE
                        </Link>
                    </div>

                    {/* Navigation */}
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold mb-1">
                            Clinician Operations
                        </span>
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-all no-underline ${
                                        isActive
                                            ? 'bg-[#F5E8E2] text-[#1C1614] font-semibold shadow-xs'
                                            : 'text-[#5A5049] hover:bg-[#F0EAE2] hover:text-[#1C1614]'
                                    }`}
                                >
                                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#C96B4E]' : 'text-[#8A7F77]'}`} />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Sidebar Bottom Widgets */}
                <div className="flex flex-col gap-4 pt-6 border-t border-[#E8DFD3]">
                    {/* Active Cohort Card */}
                    <div className="p-3.5 rounded-2xl bg-white border border-[#E5DDD2] shadow-xs flex flex-col gap-1.5">
                        <span className="text-[9px] font-mono tracking-widest text-[#8A7F77] uppercase font-bold">
                            Active Cohort
                        </span>
                        <div className="text-xs font-bold text-[#1C1614]">
                            2026 · Batch 1
                        </div>
                        <div className="text-[11px] text-[#7A6F68] leading-tight">
                            24 participants <br />
                            60 longitudinal scans
                        </div>
                        <div className="pt-1">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-[#FAF8F5] border border-[#E2D9CE] text-[#7A6F68]">
                                Demo data
                            </span>
                        </div>
                    </div>

                    {/* Local Workspace Note */}
                    <div className="flex flex-col gap-1 text-[10px] text-[#8A7F77]">
                        <span className="font-mono text-[#6A5F57]">Local workspace</span>
                        <span>JSON persistence</span>
                    </div>

                    {/* Reviewer Profile Card */}
                    <div className="flex flex-col gap-0.5 text-[10px] text-[#8A7F77] leading-tight">
                        <span className="font-bold text-[#1C1614]">Dr. Rose</span>
                        <span>Authorized admin · Reviewer</span>
                        <span className="text-[9px] text-[#A39991]">Illustrative, deidentified records.</span>
                    </div>
                </div>
            </aside>

            {/* Mobile Header Toggle */}
            <div className="md:hidden bg-[#F8F4EE] border-b border-[#EBE3D8] p-4 flex items-center justify-between sticky top-0 z-40">
                <Link href="/" className="font-serif text-lg tracking-wider font-semibold text-[#1C1614] no-underline">
                    SHYNNE
                </Link>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-[#7A6F68]">{getBreadcrumb()}</span>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className="p-2 rounded-xl bg-white border border-[#E5DDD2] text-[#1C1614]"
                    >
                        {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {/* Mobile Nav Drawer */}
            {mobileOpen && (
                <div className="md:hidden bg-[#F8F4EE] border-b border-[#EBE3D8] p-4 flex flex-col gap-2 z-40 animate-fade-in">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`px-3 py-2.5 rounded-xl text-xs font-medium flex items-center gap-2.5 transition-all no-underline ${
                                    isActive
                                        ? 'bg-[#F5E8E2] text-[#1C1614] font-semibold'
                                        : 'text-[#5A5049] hover:bg-[#F0EAE2]'
                                }`}
                            >
                                <Icon className={`w-4 h-4 ${isActive ? 'text-[#C96B4E]' : 'text-[#8A7F77]'}`} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            )}

            {/* Right Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top Header Bar */}
                <header className="h-14 border-b border-[#EBE3D8] bg-[#FAF8F5] px-6 hidden md:flex items-center justify-between sticky top-0 z-30">
                    <span className="text-xs font-mono text-[#7A6F68]">
                        {getBreadcrumb()}
                    </span>

                    <div className="flex items-center gap-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F0EAE2] text-[11px] font-mono text-[#6A5F57] border border-[#E2D9CE]">
                            Demo data
                        </span>
                        <div className="w-7 h-7 rounded-full bg-[#EADFD7] flex items-center justify-center text-xs font-bold text-[#1C1614]">
                            DR
                        </div>
                        <span className="text-xs font-medium text-[#1C1614]">
                            Dr. Rose
                        </span>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 bg-[#FAF8F5]">
                    {children}
                </main>
            </div>
        </div>
    );
}
