'use client';

import React from 'react';

export function SkinGrowth() {
    return (
        <section
            id="offering"
            aria-labelledby="offering-heading"
            className="relative w-full bg-[var(--color-espresso)] text-[var(--color-ivory)] py-16 sm:py-24 md:py-32 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-action-accent)] selection:text-[var(--color-espresso)]"
        >
            {/* Subtle Warm Atmospheric Ambient Glows */}
            <div
                className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(246,221,215,0.08)_0%,transparent_70%)] blur-3xl pointer-events-none -translate-y-1/3"
                aria-hidden="true"
            />
            <div
                className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-[radial-gradient(circle,rgba(232,154,127,0.08)_0%,transparent_70%)] blur-3xl pointer-events-none translate-y-1/4"
                aria-hidden="true"
            />

            <div className="relative max-w-[1360px] mx-auto">
                {/* Standalone AI Pill Badge on its own row */}
                <div className="mb-6 sm:mb-8 flex justify-start">
                    <div className="inline-flex items-center gap-2.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md">
                        <svg
                            width="15"
                            height="15"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="var(--color-action-accent)"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-[var(--color-action-accent)] flex-shrink-0"
                            aria-hidden="true"
                        >
                            <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3z" />
                        </svg>
                        <span className="font-sans text-xs sm:text-[13px] text-[var(--color-ivory)]/90 font-normal tracking-tight">
                            Thoughtful guidance, supported by AI and shaped by what you share about your skin.
                        </span>
                    </div>
                </div>

                {/* Heading & Subtext Row — Aligned directly to each other at the top */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 mb-12 sm:mb-16 md:mb-20">
                    {/* Left: Heading inheriting typography.css */}
                    <div className="max-w-[620px]">
                        <h2
                            id="offering-heading"
                            className="text-[var(--color-ivory)] m-0"
                        >
                            Skincare that learns with you.
                        </h2>
                    </div>

                    {/* Right: 16px Narrative Subtext (aligned flush with top of heading) */}
                    <div className="max-w-md">
                        <p className="font-sans text-base text-[var(--color-ivory)]/75 leading-relaxed font-normal m-0 md:text-left">
                            Your skin is not static. Your routine should not be either. SHYNNE brings your skin
                            scans, ingredient guidance, routine and check-ins together to make its guidance
                            more useful over time.
                        </p>
                    </div>
                </div>

                {/* 3 Pillars Grid (Skin, Routine, Progress) - Standing on their own */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-6 sm:mb-8 text-left">
                    {/* 1. Skin Card */}
                    <div className="bg-white text-[var(--color-text-primary)] rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 flex flex-col justify-between min-h-[290px] sm:min-h-[320px] border border-white/20 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            {/* Biometric Scan Icon Badge */}
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#f6ddd7] flex items-center justify-center text-[var(--color-text-primary)]">
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M4 8V5a1 1 0 0 1 1-1h3" />
                                    <path d="M16 4h3a1 1 0 0 1 1 1v3" />
                                    <path d="M20 16v3a1 1 0 0 1-1 1h-3" />
                                    <path d="M8 20H5a1 1 0 0 1-1-1v-3" />
                                    <circle cx="9" cy="11" r="0.8" fill="currentColor" />
                                    <circle cx="15" cy="11" r="0.8" fill="currentColor" />
                                    <path d="M9.5 15c.8.7 1.8 1 2.5 1s1.7-.3 2.5-1" />
                                </svg>
                            </div>

                            <span className="font-mono text-[9.5px] sm:text-[10px] font-semibold tracking-[0.22em] uppercase text-[var(--color-text-muted)]">
                                Your skin
                            </span>
                        </div>

                        <div className="mt-12 sm:mt-16">
                            <h3 className="font-serif text-[28px] sm:text-[32px] font-normal leading-tight text-[var(--color-text-primary)] mb-2">
                                Skin
                            </h3>
                            <p className="font-sans text-xs sm:text-[13px] text-[var(--color-text-secondary)] leading-relaxed m-0">
                                Your profile, scans and latest observations.
                            </p>
                        </div>
                    </div>

                    {/* 2. Routine Card */}
                    <div className="bg-white text-[var(--color-text-primary)] rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 flex flex-col justify-between min-h-[290px] sm:min-h-[320px] border border-white/20 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            {/* Skincare Dropper / Bottle Icon Badge */}
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#f6ddd7] flex items-center justify-center text-[var(--color-text-primary)]">
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <path d="M10 2h4" />
                                    <path d="M12 2v3" />
                                    <path d="M9 5h6v3H9z" />
                                    <path d="M8 8h8a2 2 0 0 1 2 2v8a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-8a2 2 0 0 1 2-2z" />
                                    <line x1="10" y1="14" x2="14" y2="14" />
                                </svg>
                            </div>

                            <span className="font-mono text-[9.5px] sm:text-[10px] font-semibold tracking-[0.22em] uppercase text-[var(--color-text-muted)]">
                                What you use
                            </span>
                        </div>

                        <div className="mt-12 sm:mt-16">
                            <h3 className="font-serif text-[28px] sm:text-[32px] font-normal leading-tight text-[var(--color-text-primary)] mb-2">
                                Routine
                            </h3>
                            <p className="font-sans text-xs sm:text-[13px] text-[var(--color-text-secondary)] leading-relaxed m-0">
                                Products, ingredients and how often you use them.
                            </p>
                        </div>
                    </div>

                    {/* 3. Progress Card */}
                    <div className="bg-white text-[var(--color-text-primary)] rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 flex flex-col justify-between min-h-[290px] sm:min-h-[320px] border border-white/20 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            {/* Bar Chart / Trend Signal Icon Badge */}
                            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#f6ddd7] flex items-center justify-center text-[var(--color-text-primary)]">
                                <svg
                                    width="20"
                                    height="20"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <line x1="6" y1="19" x2="6" y2="14" />
                                    <line x1="12" y1="19" x2="12" y2="9" />
                                    <line x1="18" y1="19" x2="18" y2="5" />
                                </svg>
                            </div>

                            <span className="font-mono text-[9.5px] sm:text-[10px] font-semibold tracking-[0.22em] uppercase text-[var(--color-text-muted)]">
                                Over time
                            </span>
                        </div>

                        <div className="mt-12 sm:mt-16">
                            <h3 className="font-serif text-[28px] sm:text-[32px] font-normal leading-tight text-[var(--color-text-primary)] mb-2">
                                Progress
                            </h3>
                            <p className="font-sans text-xs sm:text-[13px] text-[var(--color-text-secondary)] leading-relaxed m-0">
                                Check-ins that help surface useful patterns.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default SkinGrowth;
