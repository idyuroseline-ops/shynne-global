'use client';

import React, { useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';

export function RewardsPage() {
    const [copied, setCopied] = useState(false);
    const referralUrl = 'shynne.co/waitlist/ama';

    const handleCopy = () => {
        navigator.clipboard.writeText(`https://${referralUrl}`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
    };

    return (
        <section
            id="rewards"
            aria-labelledby="rewards-heading"
            className="relative w-full bg-[var(--color-sand)] text-[var(--color-text-primary)] py-20 sm:py-28 md:py-36 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
        >
            {/* Subtle Ambient Atmosphere */}
            <div
                className="absolute top-10 -left-20 w-[450px] h-[450px] rounded-full bg-[var(--color-glow-hero-blush)] opacity-35 blur-[130px] pointer-events-none"
                aria-hidden="true"
            />
            <div
                className="absolute bottom-10 right-0 w-[500px] h-[500px] rounded-full bg-[radial-gradient(circle,rgba(232,154,127,0.18)_0%,transparent_70%)] blur-[120px] pointer-events-none"
                aria-hidden="true"
            />

            <div className="relative max-w-[1240px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 xl:gap-20 items-center">
                {/* Left Column: Editorial Copy & Waitlist Call to Action */}
                <div className="lg:col-span-5 flex flex-col justify-center text-left">
                    {/* Eyebrow Label */}
                    <div className="inline-flex items-center gap-2.5 mb-4 sm:mb-5">
                        <span
                            className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                            aria-hidden="true"
                        />
                        <span className="text-[10.5px] sm:text-[11.5px] font-semibold tracking-[0.24em] uppercase text-[var(--color-text-muted)] font-mono">
                            Join the waitlist
                        </span>
                    </div>

                    {/* Main Editorial Headline */}
                    <h2
                        id="rewards-heading"
                        className="font-serif text-[40px] sm:text-5xl md:text-[54px] lg:text-[60px] font-normal leading-[1.08] tracking-[-0.025em] text-[var(--color-text-primary)] mb-6 sm:mb-7"
                    >
                        Join early. Invite thoughtfully. Enter the founding community.
                    </h2>

                    {/* Narrative Description */}
                    <p className="font-sans text-sm sm:text-base md:text-[17px] text-[var(--color-text-secondary)] leading-relaxed font-normal mb-8 sm:mb-10 max-w-lg">
                        The SHYNNE waitlist is designed to feel intentional, not transactional. You gain
                        early access to product updates, progress toward priority access through
                        thoughtful referrals, and a place in the founding community before launch.
                    </p>

                    {/* Waitlist CTA Button */}
                    <div className="flex flex-col items-start gap-3.5">
                        <a
                            href="https://forms.gle/5VJa9kdC9ZW1QJGj6"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[var(--color-text-primary)] text-[var(--color-bg-page)] text-sm sm:text-[15px] font-medium tracking-wide shadow-sm hover:bg-[var(--color-action-accent)] hover:shadow-lg transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-border-focus)] active:scale-[0.99]"
                        >
                            <span>Join the waitlist</span>
                            <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </a>
                        <p className="font-sans text-[11.5px] sm:text-[12px] text-[var(--color-text-muted)] tracking-wide">
                            Realistic rewards: early updates, referral progress and a place in the founding community.
                        </p>
                    </div>
                </div>

                {/* Right Column: Architectural Founding Member Card */}
                <div className="lg:col-span-7 flex justify-center w-full">
                    <div className="w-full max-w-[620px] bg-white rounded-[36px] sm:rounded-[48px] p-6 sm:p-9 md:p-10 shadow-[0_20px_60px_rgba(43,29,26,0.06)] border border-[#ebdcd3]/70 space-y-4 sm:space-y-4.5">
                        {/* Step 01: Join the waitlist */}
                        <div className="w-full bg-white border border-[#e8dfd7] rounded-[22px] sm:rounded-[26px] p-4.5 sm:p-5 flex items-center gap-4 sm:gap-5 transition-all duration-200 hover:border-[#dbcac0] hover:shadow-xs">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f6ded7] text-[var(--color-action-accent)] text-xs font-mono font-bold flex items-center justify-center shrink-0">
                                01
                            </div>
                            <div>
                                <h3 className="font-serif text-lg sm:text-xl font-normal text-[var(--color-text-primary)] leading-tight">
                                    Join the waitlist
                                </h3>
                                <p className="font-sans text-xs sm:text-[13px] text-[var(--color-text-secondary)] mt-1 leading-normal">
                                    Get early product updates and a place in line for launch.
                                </p>
                            </div>
                        </div>

                        {/* Step 02: Invite friends */}
                        <div className="w-full bg-white border border-[#e8dfd7] rounded-[22px] sm:rounded-[26px] p-4.5 sm:p-5 flex items-center gap-4 sm:gap-5 transition-all duration-200 hover:border-[#dbcac0] hover:shadow-xs">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f6ded7] text-[var(--color-action-accent)] text-xs font-mono font-bold flex items-center justify-center shrink-0">
                                02
                            </div>
                            <div>
                                <h3 className="font-serif text-lg sm:text-xl font-normal text-[var(--color-text-primary)] leading-tight">
                                    Invite friends
                                </h3>
                                <p className="font-sans text-xs sm:text-[13px] text-[var(--color-text-secondary)] mt-1 leading-normal">
                                    Share your link and move closer to priority access.
                                </p>
                            </div>
                        </div>

                        {/* Step 03: Enter the founding community */}
                        <div className="w-full bg-white border border-[#e8dfd7] rounded-[22px] sm:rounded-[26px] p-4.5 sm:p-5 flex items-center gap-4 sm:gap-5 transition-all duration-200 hover:border-[#dbcac0] hover:shadow-xs">
                            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#f6ded7] text-[var(--color-action-accent)] text-xs font-mono font-bold flex items-center justify-center shrink-0">
                                03
                            </div>
                            <div>
                                <h3 className="font-serif text-lg sm:text-xl font-normal text-[var(--color-text-primary)] leading-tight">
                                    Enter the founding community
                                </h3>
                                <p className="font-sans text-xs sm:text-[13px] text-[var(--color-text-secondary)] mt-1 leading-normal">
                                    Join a thoughtful group of people shaping the early experience.
                                </p>
                            </div>
                        </div>

                        {/* Referral Progress Box (Warm Blush Card) */}
                        <div className="w-full bg-[#f6ded7] rounded-[22px] sm:rounded-[26px] p-5 sm:p-6 text-left shadow-[0_4px_16px_rgba(43,29,26,0.02)] border border-[#ebd0c7]/60">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] uppercase text-[var(--color-text-muted)]">
                                    Referral Progress
                                </span>
                                <span className="font-mono text-[11px] sm:text-xs text-[var(--color-text-muted)] font-medium">
                                    3 / 5 friends
                                </span>
                            </div>

                            {/* Segmented Milestone Indicator */}
                            <div className="grid grid-cols-5 gap-2 sm:gap-2.5 my-3.5">
                                <div className="h-2 rounded-full bg-[var(--color-action-accent)] shadow-xs" />
                                <div className="h-2 rounded-full bg-[var(--color-action-accent)] shadow-xs" />
                                <div className="h-2 rounded-full bg-[var(--color-action-accent)] shadow-xs" />
                                <div className="h-2 rounded-full bg-[var(--color-action-accent)] shadow-xs" />
                                <div className="h-2 rounded-full bg-white/80" />
                            </div>

                            <p className="font-sans text-xs sm:text-[13px] text-[var(--color-text-primary)] leading-relaxed m-0 font-normal">
                                Two more referrals move you closer to{' '}
                                <span className="font-medium text-[var(--color-text-primary)]">priority access</span> and{' '}
                                <span className="font-medium text-[var(--color-text-primary)]">founding-community updates</span>.
                            </p>
                        </div>

                        {/* Shareable Link Box */}
                        <div className="w-full bg-white border border-[#e8dfd7] rounded-[22px] sm:rounded-[26px] p-5 sm:p-6 text-left">
                            <div className="flex items-center justify-between">
                                <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.2em] uppercase text-[var(--color-text-muted)]">
                                    Shareable Link
                                </span>
                                <button
                                    onClick={handleCopy}
                                    type="button"
                                    className="font-mono text-[11px] sm:text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-action-accent)] transition-colors inline-flex items-center gap-1 cursor-pointer focus:outline-none"
                                    aria-label="Copy shareable waitlist referral link"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-3.5 h-3.5 text-[var(--color-action-accent)]" />
                                            <span className="text-[var(--color-action-accent)] font-semibold">Copied!</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-3.5 h-3.5" />
                                            <span>Copy</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Link Pill Container */}
                            <div
                                onClick={handleCopy}
                                className="w-full bg-[#f6ded7] rounded-[16px] sm:rounded-[18px] py-3 sm:py-3.5 px-5 my-3 flex items-center justify-between group cursor-pointer border border-[#ebd0c7]/50 hover:border-[#e2c1b7] transition-all"
                            >
                                <span className="font-mono font-medium text-xs sm:text-sm text-[var(--color-text-primary)] tracking-wide">
                                    {referralUrl}
                                </span>
                                <span className="text-[11px] font-mono text-[var(--color-action-accent)] opacity-0 group-hover:opacity-100 transition-opacity">
                                    Click to copy
                                </span>
                            </div>

                            <p className="font-sans text-[11.5px] sm:text-[12px] text-[var(--color-text-secondary)] leading-relaxed m-0">
                                Share with people who care about thoughtful routines and real progress.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
