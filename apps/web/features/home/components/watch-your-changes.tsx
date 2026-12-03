'use client';

import React from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { ProgressTrackingView } from './progress-tracking-view';
import { trackGAEvent } from '@/shared/utils/analytics';

export function WatchYourChanges() {
    return (
        <section
            id="progress"
            aria-labelledby="attention-heading"
            className="relative w-full bg-[var(--color-espresso)] text-[var(--color-ivory)] py-16 sm:py-24 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-action-accent)] selection:text-[var(--color-espresso)]"
        >
            <div className="max-w-[1360px] mx-auto">
                {/* Header Grid: Headline on Left, Narrative + Clinical Studio CTA on Right */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 mb-8 sm:mb-12">
                    <div className="max-w-[620px]">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-peach)]/15 border border-[var(--color-peach)]/30 text-[var(--color-peach)] text-[11px] font-mono uppercase tracking-wider mb-3">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Qwen Vision Progress Engine</span>
                        </div>
                        <h2
                            id="attention-heading"
                            className="text-[var(--color-ivory)] font-serif text-3xl sm:text-4xl md:text-5xl font-normal tracking-tight"
                        >
                            Don’t just ask what works. Notice what changes.
                        </h2>
                    </div>

                    <div className="flex flex-col items-start max-w-md">
                        <p className="font-sans text-base text-[var(--color-ivory)]/75 leading-relaxed font-normal m-0">
                            Start with a Day 1 baseline scan. Follow your daily ritual. Then check in again with our 15% Ghost Overlay camera to track quantitative changes in hyperpigmentation and barrier restoration.
                        </p>
                        <div className="mt-4 flex items-center gap-3 flex-wrap">
                            <a
                                href="https://app.shynne.app"
                                onClick={() => trackGAEvent('cta_get_started', { location: 'progress_section' })}
                                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-white text-[var(--color-espresso)] font-semibold text-xs sm:text-sm hover:bg-white/90 transition-all shadow-sm group focus:outline-none"
                            >
                                <span>Get started in the app</span>
                                <ArrowUpRight className="w-4 h-4 text-[var(--color-espresso)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </a>
                        </div>
                    </div>
                </div>

                {/* Interactive Progress Tracking View Component with Split Slider, Bounding Boxes & Delta Cards */}
                <ProgressTrackingView />
            </div>
        </section>
    );
}

export default WatchYourChanges;
