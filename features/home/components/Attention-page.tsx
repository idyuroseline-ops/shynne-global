'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export function AttentionPage() {
    return (
        <section
            id="progress"
            aria-labelledby="attention-heading"
            className="relative w-full bg-[var(--color-espresso)] text-[var(--color-ivory)] py-16 sm:py-24 md:py-32 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-action-accent)] selection:text-[var(--color-espresso)]"
        >
            <div className="max-w-[1360px] mx-auto">
                {/* Header Grid: Eyebrow + Headline on Left, Narrative + CTA on Right */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12 sm:mb-16 md:mb-20">
                    {/* Left: Eyebrow + Title */}
                    <div>
                        <div className="inline-flex items-center gap-3 mb-4">
                            <span
                                className="w-6 h-[1.5px] bg-[var(--color-action-accent)]"
                                aria-hidden="true"
                            />
                            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[#b8a6a0] font-mono">
                                Keep paying attention
                            </span>
                        </div>
                        <h2
                            id="attention-heading"
                            className="font-serif text-[38px] sm:text-5xl lg:text-[56px] font-normal leading-[1.08] tracking-[-0.02em] text-[var(--color-ivory)]"
                        >
                            Don’t just ask what works.
                            <br />
                            Notice what changes.
                        </h2>
                    </div>

                    {/* Right: Explanatory Copy & CTA Button */}
                    <div className="flex flex-col items-start max-w-md">
                        <p className="font-sans text-sm sm:text-base text-[var(--color-ivory)]/75 leading-relaxed font-normal m-0">
                            Start with a skin scan. Build your routine. Then check in again. SHYNNE
                            helps you compare your skin over time, so you can notice patterns and
                            understand how your skin may be responding to your routine.
                        </p>
                        <Link
                            href="#track"
                            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[var(--color-espresso)] font-semibold text-sm hover:bg-white/90 transition-all shadow-sm group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-action-accent)]"
                        >
                            <span>Track my skin</span>
                            <ArrowUpRight className="w-4 h-4 text-[var(--color-espresso)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </Link>
                    </div>
                </div>

                {/* 3-Card Comparison & Observation Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
                    {/* Card 1: Starting Point (Baseline Photo) */}
                    <div className="flex flex-col">
                        <div className="relative w-full aspect-[4/4.5] sm:aspect-[4/4.6] rounded-[28px] sm:rounded-[36px] overflow-hidden border border-white/10 shadow-sm bg-white/5">
                            <Image
                                src="/images/hero-model.jpg"
                                alt="Starting point baseline skin check-in"
                                fill
                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 420px"
                                className="object-cover object-top transition-transform duration-700 hover:scale-[1.02]"
                            />
                            {/* Date Badge */}
                            <span className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-md text-[9px] font-mono font-medium text-black tracking-wider shadow-sm">
                                12 MAY
                            </span>
                        </div>
                        <div className="mt-3.5 text-left">
                            <span className="text-[10px] font-mono font-semibold tracking-[0.18em] uppercase text-[#b8a6a0] block">
                                Starting point
                            </span>
                            <p className="text-xs text-[var(--color-ivory)]/85 font-sans mt-1 m-0">
                                A calm baseline in soft morning light.
                            </p>
                        </div>
                    </div>

                    {/* Card 2: Latest Check-in (Progress Photo) */}
                    <div className="flex flex-col">
                        <div className="relative w-full aspect-[4/4.5] sm:aspect-[4/4.6] rounded-[28px] sm:rounded-[36px] overflow-hidden border border-white/10 shadow-sm bg-white/5">
                            <Image
                                src="/images/scan-model.jpg"
                                alt="Latest skin check-in observation"
                                fill
                                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 420px"
                                className="object-cover object-top transition-transform duration-700 hover:scale-[1.02]"
                            />
                            {/* Active Check-in Badge */}
                            <span className="absolute top-4 left-4 bg-[var(--color-action-accent)] px-2.5 py-1 rounded-md text-[9px] font-mono font-bold text-white tracking-wider shadow-sm">
                                28 JUN
                            </span>
                        </div>
                        <div className="mt-3.5 text-left">
                            <span className="text-[10px] font-mono font-semibold tracking-[0.18em] uppercase text-[var(--color-action-accent)] block">
                                Latest check-in
                            </span>
                            <p className="text-xs text-[var(--color-ivory)]/85 font-sans mt-1 m-0">
                                Another day, another useful observation.
                            </p>
                        </div>
                    </div>

                    {/* Card 3: Observation Note Card (Blush Container) */}
                    <div className="w-full aspect-[4/4.5] sm:aspect-[4/4.6] rounded-[28px] sm:rounded-[36px] bg-[var(--color-surface-note)] text-[var(--color-espresso)] p-6 sm:p-8 flex flex-col justify-between text-left shadow-sm border border-white/10">
                        {/* Eyebrow */}
                        <span className="text-[9px] sm:text-[10px] font-mono font-semibold tracking-[0.2em] uppercase text-[var(--color-text-secondary)]">
                            What you&apos;ve noticed
                        </span>

                        {/* Customer Observation Quote */}
                        <blockquote className="font-serif text-2xl sm:text-[28px] md:text-[32px] font-normal text-[var(--color-text-primary)] leading-snug my-auto">
                            &ldquo;My cheeks feel less tight on dry mornings.&rdquo;
                        </blockquote>

                        {/* Timeline & Metadata */}
                        <div>
                            {/* Week markers */}
                            <div className="flex justify-between items-center text-[10px] font-mono font-medium text-[var(--color-text-muted)] mb-2">
                                <span>Week 1</span>
                                <span>Week 6</span>
                            </div>

                            {/* Check-in Sequence Dots & Progress Track */}
                            <div
                                className="flex items-center gap-1.5"
                                aria-label="Progress timeline from week 1 to week 6"
                            >
                                <span className="w-2 h-2 rounded-full bg-[var(--color-text-primary)]" />
                                <span className="w-2 h-2 rounded-full bg-[var(--color-text-primary)]" />
                                <span className="w-2 h-2 rounded-full bg-[var(--color-text-primary)]" />
                                <span className="w-2 h-2 rounded-full bg-[var(--color-text-primary)]" />
                                <span className="w-2 h-2 rounded-full bg-[var(--color-text-primary)]" />
                                <span className="w-2 h-2 rounded-full bg-[var(--color-text-primary)]" />
                                <span className="w-2 h-2 rounded-full bg-[var(--color-text-primary)]" />
                                <span className="w-2.5 h-2.5 rounded-full bg-[var(--color-text-primary)] ring-2 ring-[var(--color-action-accent)]" />
                                <span className="flex-1 h-[1.5px] bg-[var(--color-border-strong)]/50 ml-1 rounded-full" />
                            </div>

                            {/* Responsible Medical Disclaimer */}
                            <p className="text-[9px] text-[var(--color-text-muted)] font-sans leading-tight mt-3 mb-0">
                                Your notes help reveal patterns. They do not diagnose a condition or
                                promise a result.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export const KeepPayingAttention = AttentionPage;
export default AttentionPage;
