'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';

export function CommunityPage() {
    return (
        <section
            id="community"
            aria-labelledby="community-heading"
            className="relative w-full bg-[var(--color-bg-page)] text-[var(--color-text-primary)] py-20 sm:py-28 md:py-36 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
        >
            {/* Subtle Warm Atmospheric Glows */}
            <div
                className="absolute top-1/4 -left-20 w-[420px] h-[420px] rounded-full bg-[var(--color-glow-hero-blush)] opacity-30 blur-[130px] pointer-events-none"
                aria-hidden="true"
            />
            <div
                className="absolute bottom-10 right-0 w-[480px] h-[480px] rounded-full bg-[radial-gradient(circle,rgba(232,154,127,0.15)_0%,transparent_70%)] blur-[120px] pointer-events-none"
                aria-hidden="true"
            />

            <div className="relative max-w-[1240px] mx-auto flex flex-col items-center">
                {/* Eyebrow Label */}
                <div className="inline-flex items-center gap-2.5 mb-3 sm:mb-4">
                    <span
                        className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                        aria-hidden="true"
                    />
                    <span className="text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.24em] uppercase text-[var(--color-text-muted)] font-mono">
                        Learn Together
                    </span>
                </div>

                {/* Main Editorial Headline */}
                <h2
                    id="community-heading"
                    className="font-serif text-[36px] sm:text-5xl md:text-[54px] lg:text-[58px] font-normal leading-[1.12] tracking-[-0.025em] text-[var(--color-text-primary)] text-center max-w-3xl"
                >
                    You’re not figuring it out alone.
                </h2>

                {/* Narrative Subtitle */}
                <p className="font-sans text-sm sm:text-base md:text-[17px] text-[var(--color-text-secondary)] max-w-[620px] leading-relaxed text-center mt-4 sm:mt-5 font-normal">
                    Learn from a supportive community sharing honest routines, real progress and
                    experiences with skin like yours.
                </p>

                {/* WhatsApp Community Join Action */}
                <div className="mt-7 sm:mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                    <a
                        href="https://chat.whatsapp.com/JNRfdlpEyshARLyjROD0Kf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg-page)] text-xs sm:text-sm font-medium tracking-wide shadow-sm hover:bg-[var(--color-action-accent)] hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
                    >
                        {/* WhatsApp Icon */}
                        <svg
                            className="w-4 h-4 fill-current text-[#4ade80] group-hover:text-white transition-colors"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                        >
                            <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.698.077-2.228-.553-1.637-.675-2.695-2.339-2.776-2.447-.08-.108-.66-8.77-.66-1.674 0-.797.419-1.189.569-1.35.15-.162.33-.203.441-.203.11 0 .221.002.317.007.102.006.24-.038.375.286.14.338.477 1.162.518 1.246.042.083.07.18.014.29-.055.111-.083.18-.166.276-.083.097-.175.216-.25.29-.083.082-.17.172-.073.338.098.165.433.714.93 1.156.638.569 1.177.745 1.343.827.166.083.263.07.36-.042.097-.111.415-.483.526-.65.11-.165.221-.138.373-.083.152.056.968.456 1.134.54.166.082.277.124.318.193.042.069.042.404-.102.809z" />
                        </svg>
                        <span>Join the WhatsApp Community</span>
                        <ArrowUpRight className="w-3.5 h-3.5 opacity-70 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </a>
                    <span className="text-[11.5px] sm:text-[12px] font-mono text-[var(--color-text-muted)] tracking-wider">
                        Kumasi · Accra · Lagos
                    </span>
                </div>

                {/* Main 2-Column Showcase */}
                <div className="w-full mt-12 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
                    {/* Left Column: Authentic Community Photography */}
                    <div className="lg:col-span-7 flex">
                        <div className="relative w-full rounded-[32px] sm:rounded-[44px] overflow-hidden min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] shadow-[0_12px_40px_rgba(43,29,26,0.05)] border border-[#eddcd2]/70 group">
                            <Image
                                src="/images/community-friends-hd.jpg"
                                alt="Supportive skincare community laughing and sharing experiences together"
                                fill
                                unoptimized
                                sizes="(max-width: 1024px) 100vw, 58vw"
                                className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                                priority
                            />
                        </div>
                    </div>

                    {/* Right Column: Stacked Community Voices */}
                    <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6 justify-between">
                        {/* Card 1: Naa's Personal Reflection (Warm Blush Background) */}
                        <article className="w-full bg-[#f8ded6] rounded-[28px] sm:rounded-[36px] p-6 sm:p-8 lg:p-9 flex flex-col justify-between shadow-[0_8px_30px_rgba(43,29,26,0.03)] border border-[#ebd0c7]/70 transition-all duration-300 hover:shadow-md">
                            {/* Member Meta Header */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3.5">
                                    <div className="relative w-11 h-11 rounded-full overflow-hidden border border-white/70 shadow-xs flex-shrink-0">
                                        <Image
                                            src="/images/community-avatar-naa.jpg"
                                            alt="Naa from Kumasi"
                                            fill
                                            sizes="44px"
                                            className="object-cover object-top"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-sans font-medium text-[15px] sm:text-base text-[var(--color-text-primary)] leading-tight">
                                            Naa
                                        </h3>
                                        <p className="font-mono text-[11px] sm:text-[12px] text-[var(--color-text-muted)] tracking-wider mt-0.5">
                                            Kumasi · combination skin
                                        </p>
                                    </div>
                                </div>

                                {/* Quotation Mark Accent */}
                                <span
                                    className="font-serif text-3xl sm:text-4xl text-[var(--color-action-accent)]/85 select-none leading-none"
                                    aria-hidden="true"
                                >
                                    ”
                                </span>
                            </div>

                            {/* Quote Body */}
                            <blockquote className="my-6 sm:my-8">
                                <p className="font-serif text-2xl sm:text-[27px] lg:text-[28px] leading-[1.3] text-[var(--color-text-primary)] font-normal">
                                    “I learned to notice what my skin needs, instead of chasing every trend.”
                                </p>
                            </blockquote>

                            {/* Subtle Card Footer Accent */}
                            <div className="flex items-center justify-between pt-2">
                                <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[var(--color-text-muted)]/80">
                                    Member Routine Story
                                </span>
                                <a
                                    href="https://chat.whatsapp.com/JNRfdlpEyshARLyjROD0Kf"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] font-mono uppercase tracking-wider text-[var(--color-action-accent)] hover:underline"
                                >
                                    <span>Read in group</span>
                                    <ArrowUpRight className="w-3 h-3" />
                                </a>
                            </div>

                        </article>

                        {/* Card 2: Shared Community Reflection (Parchment Sand Background) */}
                        <article className="w-full bg-[#faf6f0] rounded-[28px] sm:rounded-[36px] p-6 sm:p-8 lg:p-9 flex flex-col justify-between shadow-[0_8px_30px_rgba(43,29,26,0.03)] border border-[#ede3d7]/80 transition-all duration-300 hover:shadow-md">
                            {/* Card Header */}
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-[10.5px] sm:text-[11px] font-semibold tracking-[0.22em] uppercase text-[var(--color-text-muted)]">
                                    Shared Reflection
                                </span>
                                <span
                                    className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                                    aria-hidden="true"
                                />
                            </div>

                            {/* Reflection Quote */}
                            <blockquote className="my-6 sm:my-8">
                                <p className="font-serif text-2xl sm:text-[27px] lg:text-[28px] leading-[1.3] text-[var(--color-text-primary)] font-normal">
                                    “Progress is a feeling, a habit or a useful question.”
                                </p>
                            </blockquote>

                            {/* Medical Disclaimer Note */}
                            <p className="font-sans text-[11px] sm:text-[11.5px] text-[var(--color-text-muted)] leading-relaxed border-t border-[#ebd8cb]/60 pt-4 m-0">
                                Community experiences are personal and should not replace professional medical advice.
                            </p>
                        </article>
                    </div>
                </div>
            </div>
        </section>
    );
}
