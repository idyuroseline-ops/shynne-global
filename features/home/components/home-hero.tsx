'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';

export function HomeHero() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navLinks = [
        { label: 'How it works', href: '#how-it-works' },
        { label: 'Progress', href: '#progress' },
        { label: 'Climate', href: '#climate' },
        { label: 'Community', href: '#community' },
    ];

    return (
        <section
            aria-label="Hero Section"
            className="relative w-full min-h-screen bg-[#140e0c] text-white overflow-x-hidden flex flex-col justify-between selection:bg-[var(--color-action-accent)] selection:text-white"
        >
            {/* ======================================================== */}
            {/* FULL-BLEED BACKGROUND HERO VIDEO (ENDLESS REPEAT, MUTED) */}
            {/* ======================================================== */}
            <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
                <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover object-center filter saturate-[1.08] contrast-[1.02]"
                >
                    <source src="/videos/hero-video.mp4" type="video/mp4" />
                </video>

                {/* Cinematic Gradient Scrim: Darkened on the left for crisp text legibility */}
                <div
                    className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 via-48% to-black/30 pointer-events-none"
                    aria-hidden="true"
                />

                {/* Vertical Vignette & Bottom Blend to Section Background */}
                <div
                    className="absolute inset-0 bg-gradient-to-t from-[#140e0c]/90 via-transparent via-50% to-black/40 pointer-events-none"
                    aria-hidden="true"
                />

                {/* Subtle Warm Atmospheric Ambient Glow */}
                <div
                    className="absolute -top-24 right-0 w-[500px] h-[500px] rounded-full bg-[var(--color-glow-hero-cream)] opacity-20 blur-[150px] pointer-events-none"
                    aria-hidden="true"
                />
            </div>

            {/* Top Navigation Bar */}
            <header className="relative z-30 w-full border-b border-white/10 bg-black/25 backdrop-blur-md">
                <nav
                    className="max-w-[1400px] mx-auto px-6 sm:px-10 lg:px-16 h-18 flex items-center justify-between"
                    aria-label="Main Navigation"
                >
                    {/* Brand Logo */}
                    <Link
                        href="/"
                        className="flex items-center group focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-lg py-1 px-1.5"
                    >
                        <span className="font-sans font-bold text-base sm:text-[17px] tracking-[0.24em] text-white">
                            SHYNNE
                        </span>
                    </Link>

                    {/* Desktop Navigation Links */}
                    <div className="hidden md:flex items-center gap-8 lg:gap-11">
                        {navLinks.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                className="text-sm font-medium text-white/80 hover:text-white transition-colors py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded"
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Right Action: Join Waitlist */}
                    <div className="hidden sm:flex items-center">
                        <Link
                            href="https://forms.gle/5VJa9kdC9ZW1QJGj6"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-2.5 text-sm font-semibold text-white hover:opacity-90 transition-all py-1.5 px-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 rounded-full"
                        >
                            <span>Join the waitlist</span>
                            <span className="w-7 h-7 rounded-full bg-white text-[#140e0c] flex items-center justify-center transition-transform group-hover:scale-105 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shadow-sm">
                                <ArrowUpRight className="w-3.5 h-3.5" />
                            </span>
                        </Link>
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="flex md:hidden items-center">
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-expanded={mobileMenuOpen}
                            aria-label="Toggle navigation menu"
                            className="p-2 rounded-lg text-white hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>
                </nav>

                {/* Mobile Drawer Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden border-t border-white/10 bg-black/90 backdrop-blur-xl px-6 py-6 space-y-4">
                        <div className="flex flex-col space-y-3">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.label}
                                    href={link.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="text-base font-medium text-white/80 hover:text-white py-2 transition-colors"
                                >
                                    {link.label}
                                </Link>
                            ))}
                        </div>
                        <div className="pt-4 border-t border-white/10">
                            <Link
                                href="https://forms.gle/5VJa9kdC9ZW1QJGj6"
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => setMobileMenuOpen(false)}
                                className="w-full inline-flex items-center justify-center gap-2.5 py-3 rounded-full bg-white text-[#140e0c] text-sm font-semibold hover:bg-white/90 transition-colors"
                            >
                                <span>Join the waitlist</span>
                                <ArrowUpRight className="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                )}
            </header>

            {/* Main Hero Content: Left-Aligned Editorial Composition */}
            <div className="relative z-10 flex-1 max-w-[1400px] w-full mx-auto px-6 sm:px-10 lg:px-16 flex flex-col justify-center py-12 sm:py-16 md:py-20">
                <div className="max-w-[620px] text-left">
                    {/* Eyebrow Label with expanding terracotta bar */}
                    <div className="inline-flex items-center gap-3 mb-5 sm:mb-6 animate-hero-fade-up [animation-delay:100ms]">
                        <span
                            className="w-8 h-[1.5px] bg-[var(--color-action-accent)] origin-left animate-hero-bar-expand"
                            aria-hidden="true"
                        />
                        <span className="text-[10px] sm:text-[11.5px] font-semibold tracking-[0.26em] uppercase text-white/75 font-mono">
                            Skincare, with context
                        </span>
                    </div>

                    {/* Primary Editorial Headline: Masked Staggered Line Reveal */}
                    <h1 className="font-serif text-[44px] sm:text-6xl md:text-[68px] lg:text-[78px] font-normal text-white tracking-[-0.03em] leading-[1.05]">
                        <span className="block overflow-hidden pb-1">
                            <span className="block animate-hero-line-up [animation-delay:200ms] will-change-transform">
                                Know your skin.
                            </span>
                        </span>
                        <span className="block overflow-hidden pb-2">
                            <span className="block animate-hero-line-up [animation-delay:380ms] will-change-transform">
                                See what <span className="italic font-light text-[var(--color-glow-hero-cream)]">works</span>.
                            </span>
                        </span>
                    </h1>

                    {/* Value Proposition Description */}
                    <p className="font-sans text-sm sm:text-base md:text-lg text-white/85 leading-relaxed font-normal mt-5 mb-8 sm:mb-10 max-w-lg animate-hero-fade-up [animation-delay:520ms]">
                        Personalised guidance that helps you build your routine, follow your skin&apos;s
                        progress and adapt with confidence.
                    </p>

                    {/* Action Buttons: High-Contrast Cinematic Styles */}
                    <div className="flex flex-wrap items-center gap-3.5 sm:gap-4 mb-6 sm:mb-8 animate-hero-fade-up [animation-delay:660ms]">
                        <Link
                            href="https://forms.gle/5VJa9kdC9ZW1QJGj6"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#140e0c] text-sm sm:text-[15px] font-semibold hover:bg-white/90 hover:shadow-2xl transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white shadow-lg"
                        >
                            <span>Join the waitlist</span>
                            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                        <Link
                            href="#how-it-works"
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/10 backdrop-blur-md border border-white/25 text-white text-sm sm:text-[15px] font-semibold hover:bg-white/20 hover:border-white/40 transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white shadow-md"
                        >
                            <span>Explore the approach</span>
                            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default HomeHero;
