'use client';

import React from 'react';
import Image from 'next/image';

export function ClimatePage() {
    return (
        <section
            id="climate"
            aria-labelledby="climate-heading"
            className="relative w-full bg-[var(--color-bg-page)] text-[var(--color-text-primary)] py-16 sm:py-24 md:py-32 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
        >
            <div className="max-w-[1360px] mx-auto">
                {/* Header Grid: Eyebrow + Title on left, Narrative on right */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 sm:mb-14 md:mb-16">
                    <div>
                        {/* Eyebrow Label with terracotta accent bar */}
                        <div className="inline-flex items-center gap-3 mb-4">
                            <span
                                className="w-6 h-[1.5px] bg-[var(--color-action-accent)]"
                                aria-hidden="true"
                            />
                            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--color-text-muted)] font-mono">
                                Where you live matters
                            </span>
                        </div>
                        {/* Main Editorial Headline */}
                        <h2
                            id="climate-heading"
                            className="font-serif text-[38px] sm:text-5xl lg:text-[56px] font-normal leading-[1.08] tracking-[-0.02em] text-[var(--color-text-primary)]"
                        >
                            Your skin does not live in
                            <br />
                            a laboratory.
                        </h2>
                    </div>

                    {/* Explanatory Narrative Copy */}
                    <p className="font-sans text-sm sm:text-base text-[var(--color-text-secondary)] max-w-md leading-relaxed font-normal md:text-left m-0">
                        Heat. Humidity. Harmattan. Dry air. SHYNNE uses local climate conditions
                        alongside your skin profile to help you understand when your routine may need
                        to adapt.
                    </p>
                </div>

                {/* Large Panoramic Climate Showcase Card */}
                <div className="relative w-full aspect-[16/10] sm:aspect-[16/8.5] md:aspect-[16/8] lg:aspect-[16/7.5] rounded-[32px] sm:rounded-[44px] overflow-hidden shadow-sm border border-[var(--color-border-subtle)]">
                    {/* Unsplash Panoramic Tropical Landscape Photograph */}
                    <Image
                        src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1600&q=80"
                        alt="Lush tropical coastal climate with ocean view, palm trees and stone terraces"
                        fill
                        priority
                        sizes="(max-width: 1360px) 100vw, 1360px"
                        className="object-cover object-center transition-transform duration-700 hover:scale-[1.01]"
                    />

                    {/* Top-Right Pill Badge */}
                    <div className="absolute top-4 right-4 sm:top-7 sm:right-7 z-10">
                        <span className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full bg-white/95 backdrop-blur-md text-[var(--color-text-primary)] font-medium text-[11px] sm:text-xs tracking-tight shadow-md border border-white/40">
                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-action-accent)]" />
                            Your skin. Your routine. Your climate.
                        </span>
                    </div>

                    {/* Bottom-Left Floating Dark Espresso Climate Intelligence Card */}
                    <div className="absolute bottom-4 left-4 sm:bottom-7 sm:left-7 z-10 w-[calc(100%-2rem)] sm:w-[410px] md:w-[460px] bg-[#201513]/92 backdrop-blur-md rounded-[22px] sm:rounded-[26px] p-5 sm:p-6 text-white border border-white/10 shadow-[0_16px_36px_rgba(0,0,0,0.32)] text-left">
                        {/* 3 Climate Metric Columns */}
                        <div className="grid grid-cols-3 gap-2 sm:gap-4 items-baseline">
                            {/* Temperature Metric */}
                            <div>
                                <div className="font-serif text-2xl sm:text-3xl md:text-4xl font-normal leading-none tracking-tight">
                                    29°
                                </div>
                                <div className="text-[8.5px] sm:text-[9px] font-mono tracking-wider text-white/60 uppercase mt-1.5">
                                    Warm
                                </div>
                            </div>

                            {/* Humidity Metric */}
                            <div>
                                <div className="font-serif text-2xl sm:text-3xl md:text-4xl font-normal leading-none tracking-tight">
                                    78%
                                </div>
                                <div className="text-[8.5px] sm:text-[9px] font-mono tracking-wider text-white/60 uppercase mt-1.5">
                                    Humidity
                                </div>
                            </div>

                            {/* Climate Zone Feel */}
                            <div>
                                <div className="font-serif text-2xl sm:text-3xl md:text-4xl font-normal leading-none tracking-tight">
                                    Soft
                                </div>
                                <div className="text-[8.5px] sm:text-[9px] font-mono tracking-wider text-white/60 uppercase mt-1.5">
                                    Coastal air
                                </div>
                            </div>
                        </div>

                        {/* Thin Card Divider */}
                        <div
                            className="w-full border-t border-white/15 my-3.5 sm:my-4"
                            aria-hidden="true"
                        />

                        {/* Adaptive Guidance Copy */}
                        <p className="text-xs sm:text-[13px] text-white/85 font-sans leading-relaxed text-left m-0">
                            Humidity is higher than at your last check-in. A lighter morning layer may
                            feel more comfortable.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}

export const WhereYouLiveMatters = ClimatePage;
export default ClimatePage;
