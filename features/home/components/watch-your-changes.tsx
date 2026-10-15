'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, MoveHorizontal } from 'lucide-react';

export function WatchYourChanges() {
    const [sliderPos, setSliderPos] = useState(50);

    return (
        <section
            id="progress"
            aria-labelledby="attention-heading"
            className="relative w-full bg-[var(--color-espresso)] text-[var(--color-ivory)] py-16 sm:py-24 md:py-32 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-action-accent)] selection:text-[var(--color-espresso)]"
        >
            <div className="max-w-[1360px] mx-auto">
                {/* Header Grid: Headline on Left (aligned to top), Narrative + CTA on Right */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 mb-12 sm:mb-16 md:mb-20">
                    {/* Left: Heading inherits pure h2 from typography.css */}
                    <div className="max-w-[620px]">
                        <h2
                            id="attention-heading"
                            className="text-[var(--color-ivory)]"
                        >
                            Don’t just ask what works. Notice what changes.
                        </h2>
                    </div>

                    {/* Right: Explanatory Copy (16px from typography.css) & CTA Button */}
                    <div className="flex flex-col items-start max-w-md">
                        <p className="font-sans text-base text-[var(--color-ivory)]/75 leading-relaxed font-normal m-0">
                            Start with a skin scan. Build your routine. Then check in again. SHYNNE
                            helps you compare your skin over time, so you can notice patterns and
                            understand how your skin may be responding to your routine.
                        </p>
                        <p className="font-sans italic text-xs text-[var(--color-ivory)]/50 leading-relaxed mt-3 m-0">
                            Note: Visual representation of barrier calibration over consistent routine use. Observations help reveal patterns over time; they do not diagnose a clinical condition.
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

                {/* Image Section: Spans full width from left text edge to right text edge */}
                <div className="w-full">
                    <div className="relative w-full aspect-[4/3.5] sm:aspect-[16/9.5] md:aspect-[16/9] lg:aspect-[16/8.5] rounded-[28px] sm:rounded-[38px] overflow-hidden border border-white/10 bg-black select-none group">
                        {/* Layer 1: Base Image (Clear & Restored Skin - After Widescreen) */}
                        <Image
                            src="/images/scan-after-wide.jpg"
                            alt="Restored clear and luminous skin barrier check-in"
                            fill
                            unoptimized
                            sizes="(max-width: 1024px) 100vw, 1360px"
                            className="object-cover object-center pointer-events-none"
                            priority
                        />

                        {/* Layer 2: Overlay Image (Irritated Skin - Before Widescreen) Clipped Dynamically */}
                        <div
                            className="absolute inset-0 overflow-hidden pointer-events-none"
                            style={{
                                clipPath: `inset(0 calc(100% - ${sliderPos}%) 0 0)`,
                            }}
                        >
                            <Image
                                src="/images/scan-before-wide.jpg"
                                alt="Starting point showing active barrier irritation and texture"
                                fill
                                unoptimized
                                sizes="(max-width: 1024px) 100vw, 1360px"
                                className="object-cover object-center pointer-events-none"
                                priority
                            />
                        </div>

                        {/* Vertical Divider Line */}
                        <div
                            className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_16px_rgba(0,0,0,0.7)] z-20 pointer-events-none transform -translate-x-1/2"
                            style={{ left: `${sliderPos}%` }}
                        >
                            {/* Center Circular Glassmorphic Handle */}
                            <div className="absolute top-1/2 left-1/2 -translate-y-1/2 -translate-x-1/2 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-[var(--color-espresso)] shadow-[0_6px_28px_rgba(0,0,0,0.5)] flex items-center justify-center border-2 border-white/90">
                                <MoveHorizontal className="w-5 h-5 sm:w-6 sm:h-6 text-[var(--color-espresso)] transition-transform group-hover:scale-110" />
                            </div>
                        </div>

                        {/* Floating Corner Badges (Geist font-sans) */}
                        <div className="absolute top-4 sm:top-6 left-4 sm:left-6 z-10 pointer-events-none">
                            <span className="bg-black/65 backdrop-blur-md px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[9.5px] sm:text-[11px] font-sans font-semibold text-white/90 tracking-wider shadow-sm border border-white/10 uppercase">
                                Day 1 · Irritated Barrier
                            </span>
                        </div>

                        <div className="absolute top-4 sm:top-6 right-4 sm:right-6 z-10 pointer-events-none">
                            <span className="bg-[var(--color-action-accent)] backdrop-blur-md px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[9.5px] sm:text-[11px] font-sans font-bold text-white tracking-wider shadow-sm uppercase">
                                Week 6 · Restored & Radiant
                            </span>
                        </div>

                        {/* Floating Bottom Prompt */}
                        <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
                            <span className="bg-black/60 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] sm:text-[11px] font-sans font-medium text-white/80 tracking-widest uppercase">
                                Drag to compare
                            </span>
                        </div>

                        {/* Accessible Invisible Range Input Driving the Slider */}
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={sliderPos}
                            onChange={(e) => setSliderPos(Number(e.target.value))}
                            aria-label="Before and after skin barrier comparison slider"
                            className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30 m-0 p-0"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}

export default WatchYourChanges;
