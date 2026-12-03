'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { trackGAEvent } from '@/shared/utils/analytics';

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
                    className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/25 via-50% to-transparent pointer-events-none"
                    aria-hidden="true"
                />

                {/* Vertical Vignette & Bottom Blend to Section Background */}
                <div
                    className="absolute inset-0 bg-gradient-to-t from-[#140e0c]/80 via-transparent via-50% to-black/10 pointer-events-none"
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
                        <Image
                            src="/images/shynne-logo-light.png"
                            alt="SHYNNE"
                            width={128}
                            height={47}
                            className="h-7 sm:h-8 w-auto object-contain transition-opacity duration-200 group-hover:opacity-90"
                            priority
                        />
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
                        <a
                            href="https://app.shynne.app"
                            onClick={() => trackGAEvent('cta_get_started', { location: 'navbar' })}
                            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-white text-[#140e0c] text-xs font-semibold hover:bg-white/90 transition-all shadow-sm"
                        >
                            <span>Get Started</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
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
                            <a
                                href="https://app.shynne.app"
                                onClick={() => {
                                    trackGAEvent('cta_get_started', { location: 'mobile_menu' });
                                    setMobileMenuOpen(false);
                                }}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white text-[#140e0c] text-sm font-semibold hover:bg-white/90 transition-all mt-2"
                            >
                                <span>Get Started</span>
                                <ArrowUpRight className="w-4 h-4" />
                            </a>
                        </div>
                    </div>
                )}
            </header>

            {/* Main Hero Content: Left-Aligned Editorial Composition */}
            <div className="relative z-10 flex-1 max-w-[1400px] w-full mx-auto px-6 sm:px-10 lg:px-16 flex flex-col justify-center py-12 sm:py-16 md:py-20">
                <div className="max-w-[800px] text-left">

                    {/* Primary Editorial Headline */}
                    {/* The max-w-[800px] class controls the width to force a clean text wrap. Adjust this value to change where the line breaks. */}
                    <h1 className="text-white max-w-[800px] mb-10 animate-hero-fade-up [animation-delay:200ms]">
                        Know your skin. See what <span className="italic font-light text-[var(--color-glow-hero-cream)]">works.</span>
                    </h1>

                    {/* Value Proposition Description */}
                    <p className="font-sans text-base text-inverse leading-relaxed font-normal pb-2 sm:pb-4 max-w-lg animate-hero-fade-up [animation-delay:520ms]">
                        Personalised guidance that helps you build your routine, follow your skin&apos;s
                        progress and adapt with confidence.
                    </p>

                    {/* Main Action Button */}
                    <div className="flex flex-col items-start gap-3 mb-6 sm:mb-8 animate-hero-fade-up [animation-delay:660ms]">
                        <p className="font-sans text-sm sm:text-[15px] font-medium text-[var(--color-glow-hero-cream)] m-0">
                            Want your skin to transform?
                        </p>
                        <a
                            href="https://app.shynne.app"
                            onClick={() => trackGAEvent('cta_get_started', { location: 'hero' })}
                            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white text-[#140e0c] text-sm sm:text-[15px] font-semibold hover:bg-white/90 hover:shadow-2xl transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white shadow-lg"
                        >
                            <span>Get started</span>
                            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default HomeHero;
