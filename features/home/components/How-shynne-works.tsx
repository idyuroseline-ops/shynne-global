'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import { MoveHorizontal, ChevronLeft, ChevronRight } from 'lucide-react';

interface GalleryItem {
    id: string;
    number: string;
    tag: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    alt: string;
}

// Curated high-aesthetic editorial skincare imagery tailored to SHYNEY's warm melanin-rich visual identity
const GALLERY_ITEMS: GalleryItem[] = [
    {
        id: 'slide-1',
        number: '01',
        tag: 'BARRIER & MELANIN',
        title: 'Luminous Resilience',
        subtitle: 'Observing cellular hydration and natural barrier glow in morning light.',
        imageUrl:
            'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=1600&q=85',
        alt: 'Radiant Black woman portrait with glowing skin texture in warm golden daylight',
    },
    {
        id: 'slide-2',
        number: '02',
        tag: 'CLIMATE CALIBRATION',
        title: 'Atmospheric Balance',
        subtitle: 'Formulations responsive to seasonal humidity shifts, UV index, and dew point.',
        imageUrl:
            'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=1600&q=85',
        alt: 'Editorial portrait of woman with luminous skin in soft ambient daylight',
    },
    {
        id: 'slide-3',
        number: '03',
        tag: 'ACTIVE BOTANICALS',
        title: 'Micro-Droplet Matrix',
        subtitle: 'Bio-compatible nutrient layering that works in synergy with your skin profile.',
        imageUrl:
            'https://images.unsplash.com/photo-1608248597359-2ff92451f2fc?auto=format&fit=crop&w=1600&q=85',
        alt: 'Amber skincare serum dropper with rich dewy moisture texture',
    },
    {
        id: 'slide-4',
        number: '04',
        tag: 'DAILY RHYTHM',
        title: 'Mindful Rituals',
        subtitle: 'Replacing complicated routines with intentional, habit-forming consistency.',
        imageUrl:
            'https://images.unsplash.com/photo-1588516903720-8ceb67f9ef84?auto=format&fit=crop&w=1600&q=85',
        alt: 'Glowing portrait with warm golden reflections and flawless barrier health',
    },
    {
        id: 'slide-5',
        number: '05',
        tag: 'FORMULA HARMONY',
        title: 'Pure Hydration',
        subtitle: 'Gentle restorative moisture designed to eliminate routine conflict and friction.',
        imageUrl:
            'https://images.unsplash.com/photo-1526947425960-945c6e72858f?auto=format&fit=crop&w=1600&q=85',
        alt: 'Clean minimalist glass bottle and botanical dew droplets',
    },
    {
        id: 'slide-6',
        number: '06',
        tag: 'CONTINUOUS INTELLIGENCE',
        title: 'Quiet Evolution',
        subtitle: 'A patient feedback loop that listens, learns, and gently grows with you over time.',
        imageUrl:
            'https://images.unsplash.com/photo-1512290900672-1f5be6dc8e49?auto=format&fit=crop&w=1600&q=85',
        alt: 'Serene artistic clean-beauty editorial in soft warm studio lighting',
    },
];

export function HowShynneWorks() {
    // Stage 1: Manifesto refs
    const manifestoRef = useRef<HTMLDivElement>(null);
    const manifestoContentRef = useRef<HTMLDivElement>(null);

    // Stage 2 & 3: Gallery scroll & physics refs
    const galleryScrollSectionRef = useRef<HTMLDivElement>(null);
    const galleryViewportRef = useRef<HTMLDivElement>(null);
    const cardElementsRef = useRef<(HTMLDivElement | null)[]>([]);
    const innerImageElementsRef = useRef<(HTMLDivElement | null)[]>([]);
    const minimapViewfinderRef = useRef<HTMLDivElement>(null);

    // Active state for UI indicator
    const [activeCardIndex, setActiveCardIndex] = useState(0);

    // Virtual sliding pool & LERP physics
    const currentOffsetRef = useRef(0);
    const targetOffsetRef = useRef(0);
    const isInteractingRef = useRef(false);
    const isDraggingRef = useRef(false);
    const dragStartXRef = useRef(0);
    const dragStartOffsetRef = useRef(0);
    const snapTimerRef = useRef<NodeJS.Timeout | null>(null);
    const animFrameIdRef = useRef<number | null>(null);

    // Compute layout strides (responsive card dimensions + gap)
    const getStride = useCallback(() => {
        if (typeof window === 'undefined') return 600;
        const width = window.innerWidth;
        // Large cinematic card: 72vw on mobile, 60vw on tablet, max 780px on desktop
        const cardWidth = Math.min(780, Math.max(300, width * 0.62));
        const gap = Math.min(56, Math.max(20, width * 0.035));
        return cardWidth + gap;
    }, []);

    // Snap to nearest slide with magnetic cubic settle
    const triggerSnap = useCallback(() => {
        const stride = getStride();
        const nearestIndex = Math.round(targetOffsetRef.current / stride);
        targetOffsetRef.current = nearestIndex * stride;
    }, [getStride]);

    // Setup 60/120fps LERP & Infinite Modulo Loop
    useEffect(() => {
        const updatePhysics = () => {
            const stride = getStride();
            const totalItems = GALLERY_ITEMS.length;
            const totalLoopWidth = totalItems * stride;
            const windowWidth = window.innerWidth;

            // 1. LERP smoothing: current approaches target
            const delta = targetOffsetRef.current - currentOffsetRef.current;
            currentOffsetRef.current += delta * 0.085;

            const offset = currentOffsetRef.current;

            // 2. Infinite Modulo Position Wrapping for each card
            cardElementsRef.current.forEach((cardEl, idx) => {
                if (!cardEl) return;

                // Base virtual position for card idx
                let relativeX = idx * stride - offset;

                // Modulo wrap so items circulate continuously within [-totalLoopWidth/2, totalLoopWidth/2]
                relativeX =
                    (((relativeX % totalLoopWidth) + totalLoopWidth * 1.5) % totalLoopWidth) -
                    totalLoopWidth / 2;

                // Position card relative to screen center
                cardEl.style.transform = `translate3d(${relativeX}px, 0, 0)`;

                // 3. Overscaled Window Parallax on Inner Image
                const innerImgEl = innerImageElementsRef.current[idx];
                if (innerImgEl) {
                    // Counter-translation inside the masked frame
                    const parallaxX = -relativeX * 0.28;
                    innerImgEl.style.transform = `translate3d(${parallaxX}px, 0, 0) scale(1.38)`;
                }
            });

            // 4. Update Dual-Track Minimap Viewfinder position
            if (minimapViewfinderRef.current) {
                // Compute continuous normalized position [0, 1) in the sequence
                const normalizedPos =
                    (((offset % totalLoopWidth) + totalLoopWidth) % totalLoopWidth) / totalLoopWidth;
                const miniItemWidth = 48; // width of each mini item in minimap
                const miniGap = 8;
                const totalMinimapWidth = totalItems * miniItemWidth + (totalItems - 1) * miniGap;
                const maxViewfinderTravel = totalMinimapWidth - miniItemWidth;

                const viewfinderX = normalizedPos * maxViewfinderTravel;
                minimapViewfinderRef.current.style.transform = `translate3d(${viewfinderX}px, 0, 0)`;
            }

            // 5. Active index calculation for indicator
            const normalizedIndex =
                Math.round((((offset % totalLoopWidth) + totalLoopWidth) % totalLoopWidth) / stride) %
                totalItems;
            setActiveCardIndex((prev) => (prev !== normalizedIndex ? normalizedIndex : prev));

            animFrameIdRef.current = requestAnimationFrame(updatePhysics);
        };

        animFrameIdRef.current = requestAnimationFrame(updatePhysics);

        return () => {
            if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
            if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
        };
    }, [getStride]);

    // Handle Page Scroll to drive the horizontal track when pinned
    const handleScroll = useCallback(() => {
        // If user is actively dragging horizontally, don't override target with vertical scroll
        if (isDraggingRef.current) return;

        // 1. Stage 1 Manifesto Receding Animation
        if (manifestoRef.current && manifestoContentRef.current) {
            const mRect = manifestoRef.current.getBoundingClientRect();
            if (mRect.top <= 0) {
                const overlapProgress = Math.min(1, Math.max(0, -mRect.top / (window.innerHeight * 0.75)));
                const scale = 1 - overlapProgress * 0.08;
                const opacity = Math.max(0.1, 1 - overlapProgress * 0.9);
                manifestoContentRef.current.style.transform = `scale(${scale})`;
                manifestoContentRef.current.style.opacity = `${opacity}`;
            } else {
                manifestoContentRef.current.style.transform = 'scale(1)';
                manifestoContentRef.current.style.opacity = '1';
            }
        }

        // 2. Stage 3 Gallery Vertical-to-Horizontal Driving
        if (!galleryScrollSectionRef.current) return;
        const sectionRect = galleryScrollSectionRef.current.getBoundingClientRect();
        const totalScrollable = sectionRect.height - window.innerHeight;

        if (totalScrollable <= 0) return;

        // Scrolled distance into the pinned gallery section
        const scrolledIntoSection = -sectionRect.top;

        if (scrolledIntoSection >= 0 && scrolledIntoSection <= totalScrollable) {
            isInteractingRef.current = true;
            const stride = getStride();
            const totalItems = GALLERY_ITEMS.length;
            const totalTravel = (totalItems - 1) * stride;

            // Map vertical scroll progress to horizontal translation
            const scrollProgress = scrolledIntoSection / totalScrollable;
            targetOffsetRef.current = scrollProgress * totalTravel;

            // Kinetic snap timer on scroll pause
            if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
            snapTimerRef.current = setTimeout(() => {
                isInteractingRef.current = false;
                triggerSnap();
            }, 180);
        }
    }, [getStride, triggerSnap]);

    useEffect(() => {
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll, { passive: true });
        handleScroll();

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, [handleScroll]);

    // Pointer / Mouse Drag Scrubbing
    const handlePointerDown = (e: React.PointerEvent) => {
        isDraggingRef.current = true;
        isInteractingRef.current = true;
        dragStartXRef.current = e.clientX;
        dragStartOffsetRef.current = targetOffsetRef.current;
        if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    };

    const handlePointerMove = (e: React.PointerEvent) => {
        if (!isDraggingRef.current) return;
        const deltaX = e.clientX - dragStartXRef.current;
        // Drag in direction moves gallery
        targetOffsetRef.current = dragStartOffsetRef.current - deltaX * 1.4;
    };

    const handlePointerUp = () => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;
        triggerSnap();
    };

    // Minimap Click Navigation: Smoothly snaps main gallery to target slide
    const handleMinimapJump = (targetIndex: number) => {
        const stride = getStride();
        const totalItems = GALLERY_ITEMS.length;

        // Compute shortest offset to target index
        const currentContinuousIndex = targetOffsetRef.current / stride;
        const currentMod =
            (((currentContinuousIndex % totalItems) + totalItems) % totalItems);
        let diff = targetIndex - currentMod;

        // Wrap shortest path
        if (diff > totalItems / 2) diff -= totalItems;
        if (diff < -totalItems / 2) diff += totalItems;

        targetOffsetRef.current = (currentContinuousIndex + diff) * stride;
    };

    // Step chevron buttons
    const handleStep = (direction: 'prev' | 'next') => {
        const stride = getStride();
        const currentContinuousIndex = Math.round(targetOffsetRef.current / stride);
        const nextIndex = direction === 'next' ? currentContinuousIndex + 1 : currentContinuousIndex - 1;
        targetOffsetRef.current = nextIndex * stride;
    };

    return (
        <section
            id="how-it-works"
            aria-label="How SHYNNE Works & Infinite Gallery"
            className="relative w-full bg-[var(--color-bg-page)] text-[var(--color-text-primary)] selection:bg-[var(--color-surface-note)] selection:text-[var(--color-text-primary)]"
        >
            {/* ======================================================== */}
            {/* STAGE 1: STICKY MANIFESTO SECTION                        */}
            {/* Sticks dead-center in viewport while user scrolls down   */}
            {/* ======================================================== */}
            <div ref={manifestoRef} className="relative w-full h-[150vh]">
                <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center text-center px-6 sm:px-10 z-0 overflow-hidden">
                    {/* Warm atmospheric radiant glows */}
                    <div
                        className="absolute w-[560px] h-[560px] rounded-full bg-[var(--color-glow-hero-cream)] opacity-60 blur-[140px] pointer-events-none -top-24"
                        aria-hidden="true"
                    />
                    <div
                        className="absolute w-[480px] h-[480px] rounded-full bg-[var(--color-glow-hero-blush)] opacity-45 blur-[130px] pointer-events-none -bottom-24"
                        aria-hidden="true"
                    />

                    {/* Centered Editorial Copy */}
                    <div
                        ref={manifestoContentRef}
                        className="relative z-10 max-w-4xl mx-auto flex flex-col items-center will-change-transform transition-transform duration-75"
                    >
                        {/* Eyebrow */}
                        <div className="inline-flex items-center gap-3 mb-5 sm:mb-6">
                            <span
                                className="w-6 h-[1.5px] bg-[var(--color-action-accent)]"
                                aria-hidden="true"
                            />
                            <span className="text-[10px] sm:text-[11.5px] font-semibold tracking-[0.26em] uppercase text-[var(--color-text-muted)] font-mono">
                                A different way to approach skincare
                            </span>
                        </div>

                        {/* Main Headline */}
                        <h2 className="font-serif text-[42px] sm:text-6xl md:text-7xl lg:text-[82px] font-normal leading-[1.04] tracking-[-0.025em] text-[var(--color-text-primary)] mb-6 sm:mb-8">
                            Start with your skin.
                        </h2>

                        {/* Narrative Subtitle */}
                        <p className="font-sans text-base sm:text-lg md:text-[19px] text-[var(--color-text-secondary)] max-w-2xl mx-auto leading-relaxed font-normal">
                            SHYNNE helps you understand your skin, explore ingredients that may suit
                            your needs, and build a routine around what you learn.
                        </p>

                        {/* Subtle Scroll Cue */}
                        <div className="mt-12 sm:mt-16 inline-flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.22em] text-[var(--color-text-muted)] opacity-70">
                            <span>Scroll to explore gallery</span>
                            <span className="inline-block animate-bounce">↓</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* ======================================================== */}
            {/* STAGE 2 & 3: CURTAIN REVEAL + INFINITE PARALLAX GALLERY  */}
            {/* Slides over Manifesto with deep rounded top & shadow     */}
            {/* ======================================================== */}
            <div
                ref={galleryScrollSectionRef}
                className="relative z-10 w-full h-[380vh] -mt-[35vh]"
            >
                {/* Pinned Fullscreen Gallery Viewport */}
                <div
                    ref={galleryViewportRef}
                    className="sticky top-0 h-screen w-full overflow-hidden bg-[var(--color-bg-page)] rounded-t-[48px] sm:rounded-t-[64px] shadow-[0_-28px_80px_rgba(43,29,26,0.16)] border-t border-[var(--color-border-subtle)] flex flex-col justify-between py-6 sm:py-9 select-none"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                >
                    {/* Viewport Top Header Info Bar */}
                    <div className="w-full max-w-[1400px] mx-auto px-6 sm:px-12 flex items-center justify-between z-20">
                        <div className="inline-flex items-center gap-2.5">
                            <span
                                className="w-2 h-2 rounded-full bg-[var(--color-action-accent)]"
                                aria-hidden="true"
                            />
                            <span className="text-[10px] sm:text-[11.5px] font-semibold tracking-[0.24em] uppercase text-[var(--color-text-muted)] font-mono">
                                Archival Gallery · {GALLERY_ITEMS[activeCardIndex].number} of 0{GALLERY_ITEMS.length}
                            </span>
                        </div>

                        {/* Interactive Drag Cue */}
                        <div className="hidden sm:inline-flex items-center gap-2 text-[10.5px] font-mono uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
                            <MoveHorizontal className="w-3.5 h-3.5 text-[var(--color-action-accent)]" />
                            <span>Drag or scroll to navigate</span>
                        </div>
                    </div>

                    {/* Main Stage: Center Screen with Infinite Modulo Cards */}
                    <div className="relative w-full h-[64vh] sm:h-[68vh] md:h-[72vh] my-auto flex items-center justify-center cursor-grab active:cursor-grabbing overflow-visible">
                        {GALLERY_ITEMS.map((item, index) => {
                            const isCenterActive = activeCardIndex === index;

                            return (
                                <div
                                    key={item.id}
                                    ref={(el) => {
                                        cardElementsRef.current[index] = el;
                                    }}
                                    className={`absolute top-0 bottom-0 w-[72vw] sm:w-[62vw] md:w-[58vw] max-w-[780px] rounded-[36px] sm:rounded-[44px] overflow-hidden shadow-[0_24px_64px_rgba(43,29,26,0.16)] border border-white/20 will-change-transform transition-shadow duration-500 ${
                                        isCenterActive
                                            ? 'shadow-[0_28px_80px_rgba(43,29,26,0.22)] ring-1 ring-[var(--color-action-accent)]/50'
                                            : 'opacity-95'
                                    }`}
                                >
                                    {/* Overscaled Parallax Image Mask Window */}
                                    <div
                                        ref={(el) => {
                                            innerImageElementsRef.current[index] = el;
                                        }}
                                        className="absolute -left-[20%] top-0 w-[140%] h-full will-change-transform"
                                    >
                                        <Image
                                            src={item.imageUrl}
                                            alt={item.alt}
                                            fill
                                            sizes="(max-width: 768px) 80vw, 780px"
                                            className="object-cover object-center filter saturate-[1.08] contrast-[1.02]"
                                            priority={index < 2}
                                        />
                                    </div>

                                    {/* Cinematic Atmospheric Vignette Overlay */}
                                    <div
                                        className="absolute inset-0 bg-gradient-to-t from-[#1b100e]/90 via-[#1b100e]/25 to-black/10 pointer-events-none"
                                        aria-hidden="true"
                                    />

                                    {/* Top Corner Badge */}
                                    <div className="absolute top-6 left-6 z-10">
                                        <span className="inline-block bg-[#1b100e]/60 backdrop-blur-md text-[var(--color-ivory)] border border-white/15 px-3.5 py-1.5 rounded-full text-[9.5px] sm:text-[10.5px] font-mono tracking-[0.22em] uppercase font-medium">
                                            {item.tag}
                                        </span>
                                    </div>

                                    {/* Bottom Editorial Story Typography */}
                                    <div className="absolute bottom-0 inset-x-0 p-6 sm:p-10 md:p-12 z-10 text-left flex flex-col justify-end">
                                        <div className="flex items-center gap-3 mb-2">
                                            <span className="text-[12px] font-mono text-[var(--color-action-accent)] font-semibold tracking-widest">
                                                {item.number}
                                            </span>
                                            <span className="w-8 h-[1px] bg-white/30" />
                                        </div>

                                        <h3 className="font-serif text-3xl sm:text-4xl md:text-5xl text-white font-normal leading-[1.08] tracking-[-0.02em] mb-3">
                                            {item.title}
                                        </h3>
                                        <p className="font-sans text-xs sm:text-sm md:text-base text-white/85 leading-relaxed max-w-xl font-light">
                                            {item.subtitle}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* ======================================================== */}
                    {/* STAGE 3B: TRUE DUAL-TRACK ARCHITECTURAL MINIMAP          */}
                    {/* Scaled replica track with movable viewfinder frame       */}
                    {/* ======================================================== */}
                    <div className="w-full flex justify-center items-center z-20 px-4">
                        <div
                            role="navigation"
                            aria-label="Infinite gallery minimap"
                            className="bg-[var(--color-surface)]/95 backdrop-blur-2xl border border-[var(--color-border-subtle)] rounded-[26px] p-2.5 sm:p-3 shadow-[0_16px_48px_rgba(43,29,26,0.18)] flex items-center gap-3 sm:gap-4"
                        >
                            {/* Prev Button */}
                            <button
                                type="button"
                                onClick={() => handleStep('prev')}
                                aria-label="Previous slide"
                                className="w-8 h-8 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)]/80 flex items-center justify-center text-[var(--color-text-primary)] hover:bg-[var(--color-action-accent)] hover:text-white transition-colors cursor-pointer"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>

                            {/* The Miniature Track Container */}
                            <div className="relative flex items-center gap-2">
                                {GALLERY_ITEMS.map((item, idx) => {
                                    return (
                                        <button
                                            key={`minimap-card-${item.id}`}
                                            type="button"
                                            onClick={() => handleMinimapJump(idx)}
                                            aria-label={`Jump to slide ${idx + 1}`}
                                            className="relative w-12 h-16 rounded-xl overflow-hidden border border-black/10 transition-transform active:scale-95 cursor-pointer"
                                        >
                                            <Image
                                                src={item.imageUrl}
                                                alt={`Minimap item ${idx + 1}`}
                                                fill
                                                sizes="48px"
                                                className="object-cover"
                                            />
                                            {/* Subtle number overlay */}
                                            <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                                                <span className="font-mono text-[9px] font-bold text-white/90">
                                                    {item.number}
                                                </span>
                                            </div>
                                        </button>
                                    );
                                })}

                                {/* The Floating Viewfinder Frame (Camera Box) that glides over mini cards */}
                                <div
                                    ref={minimapViewfinderRef}
                                    className="absolute top-0 left-0 w-12 h-16 rounded-xl pointer-events-none ring-2 ring-[var(--color-action-accent)] shadow-[0_0_12px_rgba(232,154,127,0.5)] z-10 transition-transform will-change-transform"
                                >
                                    {/* Corner tick accents on viewfinder */}
                                    <div className="absolute -top-[2px] -left-[2px] w-1.5 h-1.5 border-t-2 border-l-2 border-white rounded-tl" />
                                    <div className="absolute -top-[2px] -right-[2px] w-1.5 h-1.5 border-t-2 border-r-2 border-white rounded-tr" />
                                    <div className="absolute -bottom-[2px] -left-[2px] w-1.5 h-1.5 border-b-2 border-l-2 border-white rounded-bl" />
                                    <div className="absolute -bottom-[2px] -right-[2px] w-1.5 h-1.5 border-b-2 border-r-2 border-white rounded-br" />
                                </div>
                            </div>

                            {/* Next Button */}
                            <button
                                type="button"
                                onClick={() => handleStep('next')}
                                aria-label="Next slide"
                                className="w-8 h-8 rounded-full border border-[var(--color-border-subtle)] bg-[var(--color-bg-page)]/80 flex items-center justify-center text-[var(--color-text-primary)] hover:bg-[var(--color-action-accent)] hover:text-white transition-colors cursor-pointer"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export const HowItWorks = HowShynneWorks;
export default HowShynneWorks;
