'use client';

import React from 'react';
import Image from 'next/image';

export function RoutineChecks() {
    return (
        <section
            id="routine"
            aria-labelledby="routine-heading"
            className="relative w-full bg-[var(--color-sand)] text-[var(--color-text-primary)] py-16 sm:py-24 md:py-32 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
        >
            {/* Ambient Warm Blush Glow (Bottom-Left) */}
            <div
                className="absolute bottom-10 -left-20 w-[420px] h-[420px] rounded-full bg-[var(--color-glow-hero-blush)] opacity-35 blur-[120px] pointer-events-none"
                aria-hidden="true"
            />

            <div className="max-w-[1360px] mx-auto relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 xl:gap-20 items-center">
                    {/* Left Column: Editorial Narrative & Closing Statement */}
                    <div className="lg:col-span-6 flex flex-col justify-between text-left max-w-xl mx-auto lg:mx-0">
                        <div>
                            {/* Eyebrow Label with terracotta bar */}
                            <div className="inline-flex items-center gap-3 mb-4 sm:mb-6">
                                <span
                                    className="w-6 h-[1.5px] bg-[var(--color-action-accent)]"
                                    aria-hidden="true"
                                />
                                <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--color-text-muted)] font-mono">
                                    Care that checks in
                                </span>
                            </div>

                            {/* Main Editorial Headline */}
                            <h2
                                id="routine-heading"
                                className="font-serif text-[40px] sm:text-5xl lg:text-[58px] font-normal leading-[1.08] tracking-[-0.02em] text-[var(--color-text-primary)]"
                            >
                                Your routine, in
                                <br />
                                one place.
                            </h2>

                            {/* Narrative Paragraph */}
                            <p className="font-sans text-sm sm:text-base md:text-[17px] text-[var(--color-text-secondary)] leading-relaxed font-normal mt-5 sm:mt-6 mb-12 sm:mb-16 lg:mb-24">
                                Track what you use, how often you use it and what you notice along
                                the way. Get gentle routine reminders, timely refill prompts and
                                encouraging messages to help you stay consistent, without the
                                pressure.
                            </p>
                        </div>

                        {/* Botanical Summary Statement */}
                        <p className="font-serif text-xl sm:text-2xl font-normal leading-snug text-[var(--color-text-botanical)] max-w-md m-0">
                            Know what you have. Get a reminder before you run out. Plan your next
                            purchase.
                        </p>
                    </div>

                    {/* Right Column: Visual Stage (Skincare Shelf Still Life + Floating Routine Card) */}
                    <div className="lg:col-span-6 flex justify-center relative">
                        <div className="relative w-full max-w-[560px] aspect-[4/4.8] sm:aspect-[4/4.4] lg:aspect-[4/4.6] rounded-[32px] sm:rounded-[44px] overflow-hidden shadow-sm border border-[var(--color-border-subtle)] bg-[#ebe3d8]">
                            {/* Background Unsplash Still Life Image */}
                            <Image
                                src="https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=1200&q=80"
                                alt="Skincare bottles on stone bathroom shelf"
                                fill
                                sizes="(max-width: 768px) 100vw, 560px"
                                className="object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                                priority
                            />

                            {/* Floating UI Component: "Tonight's Care" Interactive Routine Card */}
                            <div className="absolute right-3 sm:right-6 bottom-3 sm:bottom-6 z-20 w-[92%] sm:w-[320px] md:w-[340px] bg-[var(--color-surface)]/98 backdrop-blur-md rounded-[24px] sm:rounded-[28px] p-4 sm:p-5 md:p-6 shadow-[0_20px_45px_rgba(43,29,26,0.14)] border border-[var(--color-border-subtle)] text-left transition-transform duration-300 hover:-translate-y-1">
                                {/* Routine Card Header */}
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-[9px] font-mono font-semibold tracking-[0.2em] uppercase text-[var(--color-text-muted)]">
                                        Evening routine
                                    </span>
                                    <span className="text-[10px] font-mono font-medium text-[var(--color-text-muted)]">
                                        2 / 3
                                    </span>
                                </div>

                                <h3 className="font-serif text-xl sm:text-2xl font-normal text-[var(--color-text-primary)] m-0 mb-3 leading-tight">
                                    Tonight’s care
                                </h3>

                                {/* Product List */}
                                <div className="divide-y divide-[var(--color-border-subtle)]/75">
                                    {/* Item 1: Cleanser (Completed) */}
                                    <div className="py-2.5 flex items-center justify-between text-left">
                                        <div className="flex items-center gap-2.5">
                                            <span
                                                className="w-2 h-2 rounded-full bg-[#c8f135]"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-xs sm:text-[13px] font-bold text-[var(--color-text-primary)] m-0 leading-tight">
                                                    Gentle gel cleanser
                                                </p>
                                                <p className="text-[10px] text-[var(--color-text-muted)] m-0">
                                                    PM · 150 ml
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[8.5px] font-mono font-bold tracking-wider text-[var(--color-text-muted)] uppercase">
                                            Done
                                        </span>
                                    </div>

                                    {/* Item 2: Serum (Active / Next) */}
                                    <div className="py-2.5 flex items-center justify-between text-left">
                                        <div className="flex items-center gap-2.5">
                                            <span
                                                className="w-2 h-2 rounded-full bg-[#c8f135]"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-xs sm:text-[13px] font-bold text-[var(--color-text-primary)] m-0 leading-tight">
                                                    Niacinamide serum
                                                </p>
                                                <p className="text-[10px] text-[var(--color-text-muted)] m-0">
                                                    PM · 30 ml
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[8.5px] font-mono font-bold tracking-wider text-[var(--color-text-muted)] uppercase">
                                            Next
                                        </span>
                                    </div>

                                    {/* Item 3: Moisturiser (Low Stock Alert) */}
                                    <div className="py-2.5 flex items-center justify-between text-left">
                                        <div className="flex items-center gap-2.5">
                                            <span
                                                className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                                                aria-hidden="true"
                                            />
                                            <div>
                                                <p className="text-xs sm:text-[13px] font-bold text-[var(--color-text-primary)] m-0 leading-tight">
                                                    Barrier moisturiser
                                                </p>
                                                <p className="text-[10px] text-[var(--color-text-muted)] m-0">
                                                    PM · 50 ml
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[8.5px] font-mono font-bold tracking-wider text-[var(--color-action-accent)] uppercase">
                                            Low stock
                                        </span>
                                    </div>
                                </div>

                                {/* Intelligent Restock Notification Banner */}
                                <div className="mt-3.5 p-2.5 sm:p-3 rounded-2xl bg-[var(--color-surface-note)] border border-[var(--color-action-accent)]/25 flex items-center gap-2.5 text-left">
                                    <span
                                        className="w-2 h-2 rounded-full bg-[var(--color-action-accent)] shrink-0"
                                        aria-hidden="true"
                                    />
                                    <p className="text-[10px] sm:text-[11px] font-sans text-[var(--color-text-primary)] font-medium leading-tight m-0">
                                        Your moisturiser may run low in 6 days. Plan a refill?
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export const CareThatChecksIn = RoutineChecks;
export default RoutineChecks;
