'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { ArrowUpRight, X, Check, Loader2 } from 'lucide-react';
import { trackGAEvent } from '@/shared/utils/analytics';

export function CommunityPage() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        age: '',
        location: '',
        feature: '',
    });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    // Prevent body scroll when modal is open and handle Escape key
    useEffect(() => {
        if (!isModalOpen) return;

        const originalOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setIsModalOpen(false);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = originalOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isModalOpen]);

    // Reset modal state on close
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setTimeout(() => {
            if (submitted) {
                setSubmitted(false);
                setFormData({
                    name: '',
                    email: '',
                    age: '',
                    location: '',
                    feature: '',
                });
            }
        }, 300);
    };

    // Check if required fields are filled (age and feature are optional)
    const isFormComplete = Boolean(
        formData.name.trim() &&
        formData.email.trim().includes('@') &&
        formData.location.trim()
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isFormComplete || loading) return;

        setLoading(true);
        const resolvedFeature = formData.feature.trim();

        try {
            await fetch('/api/community', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    email: formData.email.trim(),
                    age: formData.age.trim(),
                    location: formData.location.trim(),
                    feature: resolvedFeature,
                    area: formData.location.trim(),
                    concern: resolvedFeature,
                }),
            });
        } catch (error) {
            console.error('Community submission error:', error);
        } finally {
            setLoading(false);
            setSubmitted(true);
            trackGAEvent('community_signup_submit', { location: formData.location.trim() || 'unspecified' });
            // Direct to WhatsApp Community
            window.open('https://chat.whatsapp.com/JNRfdlpEyshARLyjROD0Kf', '_blank');
        }
    };

    return (
        <section
            id="community"
            aria-labelledby="community-heading"
            className="relative w-full bg-white text-[var(--color-text-primary)] py-16 sm:py-24 md:py-32 px-6 sm:px-10 lg:px-16 overflow-hidden selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
        >
            <div className="max-w-[1360px] mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 xl:gap-20 items-center">
                    {/* Left Column: Authentic Community Photography */}
                    <div className="lg:col-span-6 flex justify-center">
                        <div className="relative w-full max-w-[540px] aspect-[4/4.8] rounded-[28px] sm:rounded-[36px] overflow-hidden shadow-sm border border-[var(--color-border-subtle)]">
                            <Image
                                src="/images/community-friends-hd.jpg"
                                alt="Supportive skincare community laughing and sharing experiences together"
                                fill
                                sizes="(max-width: 768px) 100vw, 540px"
                                className="object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                                priority
                            />
                        </div>
                    </div>

                    {/* Right Column: Editorial Copy & Action */}
                    <div className="lg:col-span-6 flex flex-col justify-center text-left max-w-xl mx-auto lg:mx-0">
                        {/* Heading */}
                        <h2
                            id="community-heading"
                            className="text-[var(--color-text-primary)]"
                        >
                            You’re not figuring it out alone.
                        </h2>

                        {/* Narrative Subtext (16px text-base) */}
                        <p className="font-sans text-base text-[var(--color-text-secondary)] leading-relaxed font-normal mt-5 sm:mt-6 m-0">
                            Learn from a supportive community sharing honest routines, real progress and
                            experiences with skin like yours.
                        </p>

                        {/* Medical Disclaimer Note (before button) */}
                        <p className="font-sans italic text-xs text-[var(--color-text-muted)] leading-relaxed mt-3 sm:mt-4 m-0">
                            Note: Community experiences are personal and should not replace professional medical advice.
                        </p>

                        {/* Trigger Button that opens Pop-up Form */}
                        <div className="mt-6 sm:mt-8 flex items-center">
                            <button
                                type="button"
                                onClick={() => {
                                    trackGAEvent('community_modal_open');
                                    setIsModalOpen(true);
                                }}
                                className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[var(--color-text-primary)] text-white text-xs sm:text-sm font-medium tracking-wide shadow-sm hover:bg-[var(--color-action-accent)] hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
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
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pop-up Modal */}
            {isModalOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-community-title"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
                >
                    {/* Backdrop */}
                    <div
                        onClick={handleCloseModal}
                        className="fixed inset-0 bg-[#201815]/60 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
                        aria-hidden="true"
                    />

                    {/* Modal Card */}
                    <div className="relative w-full max-w-[500px] bg-[#fffdf9] rounded-[28px] sm:rounded-[32px] p-6 sm:p-8 md:p-9 shadow-[0_24px_70px_rgba(32,24,21,0.22)] border border-[#ebdcd3] z-10 my-auto animate-in zoom-in-95 duration-200">
                        {/* Close Button */}
                        <button
                            type="button"
                            onClick={handleCloseModal}
                            aria-label="Close dialog"
                            className="absolute top-5 right-5 sm:top-6 sm:right-6 w-9 h-9 rounded-full bg-[#f6eee8] hover:bg-[#ebdcd3] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] flex items-center justify-center transition-colors cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>

                        {!submitted ? (
                            <div>
                                {/* Header */}
                                <div className="mb-6 sm:mb-7 pr-6">
                                    <div className="inline-flex items-center gap-2 mb-2.5">
                                        <span className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]" />
                                        <span className="text-[11px] font-mono font-semibold tracking-[0.2em] uppercase text-[var(--color-text-muted)]">
                                            Founding Community
                                        </span>
                                    </div>
                                    <h3
                                        id="modal-community-title"
                                        className="font-serif text-2xl sm:text-[28px] font-normal leading-[1.2] text-[var(--color-text-primary)] mb-2"
                                    >
                                        Enter the Community
                                    </h3>
                                    <p className="font-sans text-xs sm:text-[13.5px] text-[var(--color-text-secondary)] leading-relaxed">
                                        Fill in your details below to activate the link to our private WhatsApp group.
                                    </p>
                                </div>

                                {/* Form */}
                                <form onSubmit={handleSubmit} className="space-y-4">
                                    {/* Name Field */}
                                    <div>
                                        <label
                                            htmlFor="community-name"
                                            className="block text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-1.5"
                                        >
                                            Name <span className="text-[var(--color-action-accent)]">*</span>
                                        </label>
                                        <input
                                            id="community-name"
                                            type="text"
                                            required
                                            value={formData.name}
                                            onChange={(e) =>
                                                setFormData({ ...formData, name: e.target.value })
                                            }
                                            placeholder="Your full name"
                                            className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-white border border-[#dfcfc8] text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-action-accent)] focus:ring-2 focus:ring-[var(--color-action-accent)]/20 transition-all"
                                        />
                                    </div>

                                    {/* Email Field */}
                                    <div>
                                        <label
                                            htmlFor="community-email"
                                            className="block text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-1.5"
                                        >
                                            Email <span className="text-[var(--color-action-accent)]">*</span>
                                        </label>
                                        <input
                                            id="community-email"
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={(e) =>
                                                setFormData({ ...formData, email: e.target.value })
                                            }
                                            placeholder="you@email.com"
                                            className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-white border border-[#dfcfc8] text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-action-accent)] focus:ring-2 focus:ring-[var(--color-action-accent)]/20 transition-all"
                                        />
                                    </div>

                                    {/* Two Column Grid: Age & Location */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                        <div>
                                            <label
                                                htmlFor="community-age"
                                                className="block text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-1.5"
                                            >
                                                Age
                                            </label>
                                            <input
                                                id="community-age"
                                                type="text"
                                                value={formData.age}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, age: e.target.value })
                                                }
                                                placeholder="e.g. 26"
                                                className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-white border border-[#dfcfc8] text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-action-accent)] focus:ring-2 focus:ring-[var(--color-action-accent)]/20 transition-all"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="community-location"
                                                className="block text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-1.5"
                                            >
                                                Location <span className="text-[var(--color-action-accent)]">*</span>
                                            </label>
                                            <input
                                                id="community-location"
                                                type="text"
                                                required
                                                value={formData.location}
                                                onChange={(e) =>
                                                    setFormData({ ...formData, location: e.target.value })
                                                }
                                                placeholder="e.g. Lagos, Accra"
                                                className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-white border border-[#dfcfc8] text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-action-accent)] focus:ring-2 focus:ring-[var(--color-action-accent)]/20 transition-all"
                                            />
                                        </div>
                                    </div>

                                    {/* What feature are you forward to the most? */}
                                    <div>
                                        <label
                                            htmlFor="community-feature"
                                            className="block text-[11px] sm:text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-text-secondary)] mb-1"
                                        >
                                            What feature are you forward to the most?
                                        </label>
                                        <p className="font-sans text-[11px] sm:text-xs text-[var(--color-text-muted)] mb-2">
                                            Optional: write the feature you are most excited to see in the field
                                        </p>
                                        <textarea
                                            id="community-feature"
                                            rows={3}
                                            value={formData.feature}
                                            onChange={(e) =>
                                                setFormData({ ...formData, feature: e.target.value })
                                            }
                                            placeholder="Write here..."
                                            className="w-full px-4 py-2.5 sm:py-3 rounded-xl bg-white border border-[#dfcfc8] text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-action-accent)] focus:ring-2 focus:ring-[var(--color-action-accent)]/20 transition-all resize-none"
                                        />
                                    </div>

                                    {/* Activation Action Button */}
                                    <div className="pt-3">
                                        <button
                                            type="submit"
                                            disabled={!isFormComplete || loading}
                                            className={`w-full flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-xs sm:text-sm font-medium tracking-wide transition-all duration-300 ${
                                                isFormComplete && !loading
                                                    ? 'bg-[var(--color-text-primary)] text-white hover:bg-[var(--color-action-accent)] shadow-md hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0'
                                                    : 'bg-[#e7ddd6] text-[#93827b] cursor-not-allowed opacity-60'
                                            }`}
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin text-[var(--color-action-accent)]" />
                                                    <span>Connecting to WhatsApp...</span>
                                                </>
                                            ) : (
                                                <>
                                                    {/* WhatsApp Icon */}
                                                    <svg
                                                        className={`w-4 h-4 fill-current transition-colors ${
                                                            isFormComplete ? 'text-[#4ade80]' : 'text-[#93827b]'
                                                        }`}
                                                        viewBox="0 0 24 24"
                                                        aria-hidden="true"
                                                    >
                                                        <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.698.077-2.228-.553-1.637-.675-2.695-2.339-2.776-2.447-.08-.108-.66-8.77-.66-1.674 0-.797.419-1.189.569-1.35.15-.162.33-.203.441-.203.11 0 .221.002.317.007.102.006.24-.038.375.286.14.338.477 1.162.518 1.246.042.083.07.18.014.29-.055.111-.083.18-.166.276-.083.097-.175.216-.25.29-.083.082-.17.172-.073.338.098.165.433.714.93 1.156.638.569 1.177.745 1.343.827.166.083.263.07.36-.042.097-.111.415-.483.526-.65.11-.165.221-.138.373-.083.152.056.968.456 1.134.54.166.082.277.124.318.193.042.069.042.404-.102.809z" />
                                                    </svg>
                                                    <span>Join the WhatsApp Community</span>
                                                    <ArrowUpRight className="w-3.5 h-3.5" />
                                                </>
                                            )}
                                        </button>

                                        {!isFormComplete && (
                                            <p className="font-sans text-[11px] text-center text-[var(--color-text-muted)] mt-2">
                                                Please complete the required fields above to activate the community link.
                                            </p>
                                        )}
                                    </div>
                                </form>
                            </div>
                        ) : (
                            /* Success State */
                            <div className="text-center py-6 sm:py-8">
                                <div className="w-14 h-14 rounded-full bg-[#e8f5e9] text-[#2e7d32] mx-auto flex items-center justify-center mb-4">
                                    <Check className="w-7 h-7" />
                                </div>
                                <h3 className="font-serif text-2xl font-normal text-[var(--color-text-primary)] mb-2">
                                    You&apos;re in!
                                </h3>
                                <p className="font-sans text-xs sm:text-sm text-[var(--color-text-secondary)] max-w-sm mx-auto mb-6 leading-relaxed">
                                    Your details have been saved, and we&apos;ve opened the WhatsApp group link in a new tab.
                                </p>

                                <div className="space-y-3">
                                    <a
                                        href="https://chat.whatsapp.com/JNRfdlpEyshARLyjROD0Kf"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[var(--color-text-primary)] text-white text-xs sm:text-sm font-medium hover:bg-[var(--color-action-accent)] transition-colors w-full"
                                    >
                                        <span>Re-open WhatsApp Link</span>
                                        <ArrowUpRight className="w-3.5 h-3.5" />
                                    </a>

                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        className="w-full py-2.5 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
                                    >
                                        Done
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}

export default CommunityPage;
