'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';

export function Footer() {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !email.includes('@')) return;

        setLoading(true);
        try {
            const res = await fetch('/api/waitlist', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            if (res.ok) {
                setSubmitted(true);
                setEmail('');
            } else {
                // If API fails or offline, forward to Google Form
                window.open('https://forms.gle/5VJa9kdC9ZW1QJGj6', '_blank');
            }
        } catch {
            window.open('https://forms.gle/5VJa9kdC9ZW1QJGj6', '_blank');
        } finally {
            setLoading(false);
        }
    };

    return (
        <footer className="w-full overflow-hidden">
            {/* Upper Pre-Footer CTA Section (Commented Out)
            <section
                id="waitlist-cta"
                aria-labelledby="cta-heading"
                className="relative w-full bg-[var(--color-bg-page)] text-[var(--color-text-primary)] py-20 sm:py-28 md:py-36 px-6 sm:px-10 lg:px-16 selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
            >
                Subtle Ambient Radial Glow
                <div
                    className="absolute top-1/3 -left-24 w-[450px] h-[450px] rounded-full bg-[var(--color-glow-hero-blush)] opacity-35 blur-[130px] pointer-events-none"
                    aria-hidden="true"
                />

                <div className="relative max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 xl:gap-20 items-center">
                    Left Column: Form & Editorial Narrative
                    <div className="lg:col-span-6 flex flex-col justify-between text-left">
                        <div>
                            Eyebrow Label
                            <div className="inline-flex items-center gap-2.5 mb-4 sm:mb-5">
                                <span
                                    className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                                    aria-hidden="true"
                                />
                                <span className="text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.24em] uppercase text-[var(--color-text-muted)] font-mono">
                                    Your skin, your story
                                </span>
                            </div>

                            Main Display Headline
                            <h2
                                id="cta-heading"
                                className="font-serif text-[42px] sm:text-5xl md:text-[56px] lg:text-[62px] font-normal leading-[1.08] tracking-[-0.025em] text-[var(--color-text-primary)] mb-3"
                            >
                                Ready to know your skin better?
                            </h2>

                            Narrative Subtitle
                            <p className="font-sans text-base sm:text-lg text-[var(--color-text-secondary)] font-normal mb-8 sm:mb-10">
                                Join the SHYNNE waitlist.
                            </p>

                            Interactive Email Waitlist Form
                            <form onSubmit={handleSubmit} className="w-full max-w-[460px]">
                                <div className="relative flex items-center bg-white rounded-full p-1.5 pl-6 border border-[#e2d5cb] shadow-sm focus-within:border-[var(--color-action-accent)] focus-within:ring-2 focus-within:ring-[var(--color-action-accent)]/20 transition-all">
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Email address"
                                        className="w-full bg-transparent text-sm sm:text-[15px] text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none pr-3"
                                    />
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="shrink-0 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[var(--color-text-primary)] text-white text-xs sm:text-sm font-medium tracking-wide hover:bg-[var(--color-action-accent)] transition-all duration-200 group active:scale-95 cursor-pointer"
                                    >
                                        <span>{loading ? 'Joining...' : 'Join the waitlist'}</span>
                                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                    </button>
                                </div>

                                {submitted && (
                                    <p className="font-sans text-xs text-[var(--color-action-accent)] font-medium mt-2.5 flex items-center gap-1.5">
                                        <Check className="w-3.5 h-3.5" />
                                        <span>You&apos;re in! We&apos;ve added you to the founding waitlist.</span>
                                    </p>
                                )}

                                <p className="font-sans text-[11px] sm:text-xs text-[var(--color-text-muted)] mt-3">
                                    No spam. Just product updates and early access.
                                </p>
                            </form>
                        </div>

                        Philosophical Closing Statement
                        <p className="font-serif text-2xl sm:text-[26px] md:text-[28px] text-[var(--color-text-primary)] font-normal leading-[1.3] mt-12 sm:mt-16 md:mt-24 max-w-md">
                            Your skin changes. Your understanding can grow with it.
                        </p>
                    </div>

                    Right Column: Hero Portrait Photography
                    <div className="lg:col-span-6 flex justify-center w-full">
                        <div className="relative w-full rounded-[36px] sm:rounded-[48px] overflow-hidden min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] shadow-[0_16px_50px_rgba(43,29,26,0.06)] border border-[#ebdcd3]/70 group">
                            <Image
                                src="/images/footer-model.jpg"
                                alt="Radiant woman smiling calmly in natural warm sunlight"
                                fill
                                unoptimized
                                sizes="(max-width: 1024px) 100vw, 50vw"
                                className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                                priority
                            />

                            Floating Pill Badge
                            <div className="absolute bottom-6 right-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/90 backdrop-blur-md border border-white/80 shadow-md transition-transform duration-300 group-hover:-translate-y-0.5">
                                <span
                                    className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                                    aria-hidden="true"
                                />
                                <span className="text-[11px] sm:text-xs font-mono text-[var(--color-text-primary)] font-medium tracking-wide">
                                    Made for skin in motion
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            */}

            {/* Lower Dark Espresso Footer */}
            <div className="w-full bg-[#201815] text-[#FAF7F2]">
                <div className="max-w-[1240px] mx-auto py-16 sm:py-20 lg:py-24 px-6 sm:px-10 lg:px-16">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
                        {/* Brand Column */}
                        <div className="lg:col-span-7 flex flex-col text-left">
                            {/* Brand Logo */}
                            <div className="mb-6">
                                <Link href="/" className="inline-block group focus:outline-none">
                                    <Image
                                        src="/images/shynne-logo-light.png"
                                        alt="SHYNNE"
                                        width={140}
                                        height={51}
                                        className="h-8 sm:h-9 w-auto object-contain transition-opacity duration-200 group-hover:opacity-90"
                                    />
                                </Link>
                            </div>

                            {/* Purpose Statement - High Contrast Clear Warm Ivory */}
                            <h3
                                style={{ color: '#FAF7F2' }}
                                className="font-serif text-2xl sm:text-3xl lg:text-[32px] font-normal leading-[1.25] text-[#FAF7F2] !text-[#FAF7F2] max-w-lg mb-4"
                            >
                                Created with African skin in mind. Designed for the climates we live in.
                            </h3>

                            {/* Narrative Description */}
                            <p
                                style={{ color: '#DDD2CA' }}
                                className="font-sans text-xs sm:text-[14px] text-[#DDD2CA] !text-[#DDD2CA] leading-relaxed max-w-md"
                            >
                                Your skincare companion for thoughtful routines, reflective progress and
                                guidance that stays in context.
                            </p>
                        </div>

                        {/* Navigation Columns */}
                        <div className="lg:col-span-5 flex justify-start lg:justify-end gap-14 sm:gap-20 text-left">
                            {/* Explore Column */}
                            <div className="space-y-3.5">
                                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#CDBDB3] font-semibold mb-4">
                                    Explore
                                </p>
                                <ul className="space-y-2.5 text-xs sm:text-[13.5px] font-sans">
                                    <li>
                                        <Link href="#how-it-works" className="text-[#FAF7F2] hover:text-[#E29D80] transition-colors">
                                             How it works
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="#routine" className="text-[#FAF7F2] hover:text-[#E29D80] transition-colors">
                                            Progress
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="#climate" className="text-[#FAF7F2] hover:text-[#E29D80] transition-colors">
                                            Climate
                                        </Link>
                                    </li>
                                    <li>
                                        <Link href="#community" className="text-[#FAF7F2] hover:text-[#E29D80] transition-colors">
                                            Community
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            {/* Company Column */}
                            <div className="space-y-3.5">
                                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#CDBDB3] font-semibold mb-4">
                                    Company
                                </p>
                                <ul className="space-y-2.5 text-xs sm:text-[13.5px] font-sans">
                                    <li>
                                        <Link href="#familiar" className="text-[#FAF7F2] hover:text-[#E29D80] transition-colors">
                                            About SHYNNE
                                        </Link>
                                    </li>
                                    <li>
                                        <a href="https://forms.gle/5VJa9kdC9ZW1QJGj6" target="_blank" rel="noopener noreferrer" className="text-[#FAF7F2] hover:text-[#E29D80] transition-colors">
                                            Waitlist Form
                                        </a>
                                    </li>
                                    <li>
                                        <a href="https://chat.whatsapp.com/JNRfdlpEyshARLyjROD0Kf" target="_blank" rel="noopener noreferrer" className="text-[#FAF7F2] hover:text-[#E29D80] transition-colors">
                                            Community Group
                                        </a>
                                    </li>
                                    <li>
                                        <a href="mailto:hello@shynne.co" className="text-[#FAF7F2] hover:text-[#E29D80] transition-colors">
                                            Contact
                                        </a>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Divider Line */}
                    <div className="w-full border-t border-white/15 my-10 sm:my-12" />

                    {/* Bottom Metadata Row */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11.5px] text-[#B5A499]">
                        <span className="font-mono tracking-wider text-[#C4B2A6]">
                            © 2026 SHYNNE
                        </span>
                        <span className="font-sans text-[#B5A499]">
                            Informational skincare guidance, not diagnosis.
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export const FooterPage = Footer;
export default Footer;
