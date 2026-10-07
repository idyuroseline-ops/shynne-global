'use client';

import React from 'react';

export function OfferingPage() {
    return (
        <section
            id="offering"
            aria-labelledby="offering-heading"
            className="relative w-full bg-[var(--color-bg-page)] text-[var(--color-text-primary)] py-20 sm:py-28 md:py-36 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
        >
            {/* Subtle Warm Atmospheric Ambient Glows */}
            <div
                className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-[radial-gradient(circle,rgba(246,221,215,0.45)_0%,transparent_70%)] blur-3xl pointer-events-none -translate-y-1/3"
                aria-hidden="true"
            />
            <div
                className="absolute bottom-10 right-10 w-[450px] h-[450px] bg-[radial-gradient(circle,rgba(232,154,127,0.18)_0%,transparent_70%)] blur-3xl pointer-events-none translate-y-1/4"
                aria-hidden="true"
            />

            <div className="relative max-w-[1240px] mx-auto flex flex-col items-center text-center">
                {/* Section Eyebrow */}
                <div className="inline-flex items-center gap-2.5 mb-4 sm:mb-5">
                    <span
                        className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                        aria-hidden="true"
                    />
                    <span className="text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.24em] uppercase text-[var(--color-text-muted)] font-mono">
                        Guidance that grows with you
                    </span>
                </div>

                {/* Main Editorial Headline */}
                <h2
                    id="offering-heading"
                    className="font-serif text-[40px] sm:text-[52px] md:text-[60px] lg:text-[64px] font-normal leading-[1.08] tracking-[-0.025em] text-[var(--color-text-primary)] mb-5 sm:mb-6 max-w-4xl"
                >
                    Skincare that learns with you.
                </h2>

                {/* Subtitle / Explanatory Narrative */}
                <p className="font-sans text-sm sm:text-base md:text-[16px] text-[var(--color-text-secondary)] max-w-[660px] leading-relaxed mx-auto mb-12 sm:mb-16 font-normal">
                    Your skin is not static. Your routine should not be either. SHYNNE brings your skin
                    scans, ingredient guidance, routine and check-ins together to make its guidance
                    more useful over time.
                </p>

                {/* Main Showcase Container: A CALM FEEDBACK LOOP */}
                <div className="w-full bg-[#f6eee7] rounded-[32px] sm:rounded-[44px] p-6 sm:p-9 md:p-12 border border-[#eddcd2] shadow-[0_12px_44px_rgba(43,29,26,0.03)] text-left">
                    {/* Header Row inside Card */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 sm:mb-8">
                        <div className="inline-flex items-center gap-2.5">
                            <span
                                className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                                aria-hidden="true"
                            />
                            <span className="text-[10.5px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--color-text-muted)] font-mono">
                                A calm feedback loop
                            </span>
                        </div>

                        <span className="font-sans text-xs sm:text-[13px] text-[var(--color-text-muted)] tracking-normal">
                            Transparent &middot; contextual &middot; yours
                        </span>
                    </div>

                    {/* 3 White Pillars Grid (Skin, Routine, Progress) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                        {/* 1. Skin Card */}
                        <div className="bg-white rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 flex flex-col justify-between min-h-[290px] sm:min-h-[320px] border border-[#f0e6e0] shadow-[0_4px_20px_rgba(43,29,26,0.02)] transition-all duration-300 hover:shadow-[0_8px_30px_rgba(43,29,26,0.05)] hover:-translate-y-1">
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
                        <div className="bg-white rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 flex flex-col justify-between min-h-[290px] sm:min-h-[320px] border border-[#f0e6e0] shadow-[0_4px_20px_rgba(43,29,26,0.02)] transition-all duration-300 hover:shadow-[0_8px_30px_rgba(43,29,26,0.05)] hover:-translate-y-1">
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
                        <div className="bg-white rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 flex flex-col justify-between min-h-[290px] sm:min-h-[320px] border border-[#f0e6e0] shadow-[0_4px_20px_rgba(43,29,26,0.02)] transition-all duration-300 hover:shadow-[0_8px_30px_rgba(43,29,26,0.05)] hover:-translate-y-1">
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

                    {/* Bottom Dark Explanation Bar: "WHY THIS?" */}
                    <div className="w-full bg-[#201815] text-[#fbf7f4] rounded-[18px] sm:rounded-[22px] p-4 sm:p-5 flex items-center gap-4 shadow-md border border-white/5">
                        {/* Circular Info Icon */}
                        <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f6ddd7] text-[#201815] flex-shrink-0 flex items-center justify-center">
                            <svg
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <line x1="12" y1="8" x2="12" y2="8.01" />
                                <line x1="12" y1="11" x2="12" y2="16" />
                            </svg>
                        </div>

                        {/* Explanation Content */}
                        <div className="flex-1 min-w-0">
                            <div className="font-mono text-[9px] sm:text-[9.5px] font-semibold tracking-[0.22em] uppercase text-[#b8a6a0] mb-0.5">
                                Why this?
                            </div>
                            <p className="font-sans text-xs sm:text-[13px] text-[#f2e9e4] leading-relaxed m-0 font-normal">
                                This suggestion considers your latest check-in, combination skin profile
                                and current humidity. You can review or change any input.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Bottom Floating Pill Badge */}
                <div className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white border border-[#eddcd2] shadow-[0_4px_18px_rgba(43,29,26,0.04)] mt-8 sm:mt-10">
                    {/* Sparkle Icon */}
                    <svg
                        width="16"
                        height="16"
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

                    <span className="font-sans text-xs sm:text-[13px] text-[var(--color-text-secondary)] font-normal tracking-tight">
                        Thoughtful guidance, supported by AI and shaped by what you share about your skin.
                    </span>
                </div>
            </div>
        </section>
    );
}

export const SkincareThatLearnsWithYou = OfferingPage;
export default OfferingPage;
