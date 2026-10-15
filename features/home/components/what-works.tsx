'use client';

import React from 'react';
import Image from 'next/image';

export function WhatWorks() {
    return (
        <section
            id="what-works"
            aria-labelledby="what-works-heading"
            className="relative w-full bg-[var(--color-sand)] text-[var(--color-text-primary)] py-16 sm:py-24 md:py-32 px-6 sm:px-10 lg:px-16 overflow-hidden"
        >
            <div className="max-w-[1360px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 xl:gap-20 items-center">
                    {/* Left Column: Editorial Photo */}
                    <div className="lg:col-span-6 flex justify-center">
                        <div className="relative w-full max-w-[540px] aspect-[4/4.8] rounded-[28px] sm:rounded-[36px] overflow-hidden shadow-sm border border-[var(--color-border-subtle)]">
                            <Image
                                src="/images/sound-familiar.jpg"
                                alt="Woman holding skincare serum dropper bottle at bathroom mirror"
                                fill
                                sizes="(max-width: 768px) 100vw, 540px"
                                className="object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                            />
                        </div>
                    </div>

                    {/* Right Column: Editorial Copy */}
                    <div className="lg:col-span-6 flex flex-col justify-center text-left max-w-xl mx-auto lg:mx-0">
                        {/* Botanical Eyebrow Statement */}
                        <p className="font-sans text-xs font-semibold tracking-[0.15em] uppercase text-[var(--color-text-botanical)] mb-8 sm:mb-10">
                            Skincare should not feel like trial and error forever.
                        </p>

                        {/* Main Editorial Headline */}
                        <h2
                            id="what-works-heading"
                            className="text-[var(--color-text-primary)]"
                        >
                            What works for them might not work for you.
                        </h2>

                        {/* Body Narrative */}
                        <p className="font-sans text-base text-[var(--color-text-secondary)] leading-relaxed font-normal mt-5 sm:mt-6 m-0">
                            A product goes viral. Someone says it changed their skin. You try it.
                            Sometimes it works. Sometimes your skin has other plans. After trying
                            product after product, it can be hard to know what is actually helping.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}

export const SecondPage = WhatWorks;
export const SoundFamiliar = WhatWorks;
export default WhatWorks;
