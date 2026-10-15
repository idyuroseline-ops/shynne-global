'use client';

import React from 'react';
import Image from 'next/image';

export function Climate() {
    return (
        <section
            id="climate"
            aria-labelledby="climate-heading"
            className="relative w-full bg-[var(--color-bg-page)] text-[var(--color-text-primary)] py-16 sm:py-24 md:py-32 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
        >
            <div className="max-w-[1360px] mx-auto">
                {/* Header Grid: Headline on left, Narrative on right, aligned items-start */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-10 sm:mb-14 md:mb-16">
                    {/* Left: Heading with controlled wrap width */}
                    <div className="max-w-[600px]">
                        <h2
                            id="climate-heading"
                            className="text-[var(--color-text-primary)]"
                        >
                            Your skin does not live in a laboratory.
                        </h2>
                    </div>

                    {/* Right: Narrative Group with 14px Uppercase Header */}
                    <div className="max-w-md flex flex-col items-start">
                        <p className="font-sans text-sm font-semibold uppercase tracking-wider text-[var(--color-text-primary)] mb-3 m-0">
                            Your skin. Your routine. Your climate.
                        </p>
                        <p className="font-sans text-base text-[var(--color-text-secondary)] leading-relaxed font-normal md:text-left m-0">
                            Heat. Humidity. Harmattan. Dry air. SHYNNE uses local climate conditions
                            alongside your skin profile to help you understand when your routine may need
                            to adapt.
                        </p>
                    </div>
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
                </div>
            </div>
        </section>
    );
}

export default Climate;
