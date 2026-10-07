'use client';

import React from 'react';
import Image from 'next/image';

export function SecondPage() {
    return (
        <section
            id="familiar"
            aria-labelledby="familiar-heading"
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
                    <div className="lg:col-span-6 flex flex-col justify-between text-left max-w-xl mx-auto lg:mx-0">
                        {/* Eyebrow Label with terracotta bar */}
                        <div className="inline-flex items-center gap-3 mb-4 sm:mb-6">
                            <span
                                className="w-6 h-[1.5px] bg-[var(--color-action-accent)]"
                                aria-hidden="true"
                            />
                            <span className="text-[10px] sm:text-[11px] font-semibold tracking-[0.24em] uppercase text-[var(--color-text-muted)] font-mono">
                                Sound familiar?
                            </span>
                        </div>

                        {/* Main Editorial Headline */}
                        <h2
                            id="familiar-heading"
                            className="font-serif text-[38px] sm:text-5xl lg:text-[54px] font-normal leading-[1.1] tracking-[-0.02em] text-[var(--color-text-primary)]"
                        >
                            What works for them
                            <br />
                            might not work for you.
                        </h2>

                        {/* Body Narrative */}
                        <p className="font-sans text-sm sm:text-base md:text-[17px] text-[var(--color-text-secondary)] leading-relaxed font-normal mt-5 sm:mt-6 mb-10 sm:mb-14 lg:mb-16">
                            A product goes viral. Someone says it changed their skin. You try it.
                            Sometimes it works. Sometimes your skin has other plans. After trying
                            product after product, it can be hard to know what is actually helping.
                        </p>

                        {/* Delicate Divider */}
                        <div
                            className="w-full border-t border-[var(--color-border-strong)]/35 mb-6 sm:mb-8"
                            aria-hidden="true"
                        />

                        {/* Botanical Summary Statement */}
                        <p className="font-serif text-xl sm:text-2xl font-normal leading-snug text-[var(--color-text-botanical)] m-0">
                            Skincare should not feel like trial and error
                            <br className="hidden sm:inline" />
                            {' '}forever.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}

export const SoundFamiliar = SecondPage;
export default SecondPage;
