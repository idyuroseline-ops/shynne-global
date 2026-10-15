'use client';

import React, { useEffect, useRef } from 'react';
import '@/shared/styles/how-shynne-works.css';

interface GalleryItem {
    id: string;
    number: string;
    tag: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    alt: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
    {
        id: 'slide-1',
        number: '01',
        tag: 'QUIETLY CONSIDERS',
        title: 'Scan',
        subtitle: 'See what your skin is showing.',
        imageUrl: '/images/operation/dark-skin-lady-with-afro.jpeg',
        alt: 'Close-up portrait of woman with natural afro examining skin texture',
    },
    {
        id: 'slide-2',
        number: '02',
        tag: 'CLIMATE ADAPTIVE',
        title: 'Understand',
        subtitle: 'Get personalised guidance shaped by your skin and climate.',
        imageUrl: '/images/operation/fair-lady-in-braids.jpeg',
        alt: 'Radiant portrait of woman with braids in warm ambient lighting',
    },
    {
        id: 'slide-3',
        number: '03',
        tag: 'FORMULA HARMONY',
        title: 'Track',
        subtitle: 'Keep your routine, products and observations in one place.',
        imageUrl: '/images/operation/natural-curls-in-soft-profile.png',
        alt: 'Profile portrait of woman with natural curls showcasing clear skin texture',
    },
    {
        id: 'slide-4',
        number: '04',
        tag: 'CONTINUOUS INTELLIGENCE',
        title: 'Check in again',
        subtitle: 'Notice patterns and changes over time.',
        imageUrl: '/images/operation/fat-lady.jpeg',
        alt: 'Joyful glowing woman smiling, celebrating healthy skin transformation',
    },
];

export function HowShynneWorks() {
    const galleryScrollSectionRef = useRef<HTMLDivElement>(null);

    // Refs for Modulo Math rendering
    const cardElementsRef = useRef<(HTMLLIElement | null)[]>([]);
    const innerImageElementsRef = useRef<(HTMLImageElement | null)[]>([]);
    
    const minimapElementsRef = useRef<(HTMLDivElement | null)[]>([]);
    const minimapInnerImageElementsRef = useRef<(HTMLImageElement | null)[]>([]);
    
    const minimapInfoElementsRef = useRef<(HTMLDivElement | null)[]>([]);

    const targetOffsetRef = useRef(0);
    const currentOffsetRef = useRef(0);
    const animFrameIdRef = useRef<number | null>(null);

    // The Animation Engine (Modulo wrapping instead of DOM insertion)
    useEffect(() => {
        let isRunning = true;
        
        cardElementsRef.current = cardElementsRef.current.slice(0, GALLERY_ITEMS.length);
        innerImageElementsRef.current = innerImageElementsRef.current.slice(0, GALLERY_ITEMS.length);
        minimapElementsRef.current = minimapElementsRef.current.slice(0, GALLERY_ITEMS.length);
        minimapInnerImageElementsRef.current = minimapInnerImageElementsRef.current.slice(0, GALLERY_ITEMS.length);
        minimapInfoElementsRef.current = minimapInfoElementsRef.current.slice(0, GALLERY_ITEMS.length);

        const updatePhysics = () => {
            if (!isRunning) return;

            const stride = window.innerHeight;
            const miniStride = 250;
            const totalItems = GALLERY_ITEMS.length;
            const totalLoopHeight = totalItems * stride;
            const miniLoopHeight = totalItems * miniStride;

            // LERP interpolation for smooth tracking
            const delta = targetOffsetRef.current - currentOffsetRef.current;
            currentOffsetRef.current += delta * 0.085; // Slightly higher for responsiveness on scroll
            
            const offset = currentOffsetRef.current;
            const miniOffset = (offset / stride) * miniStride;

            // 1. Update Main Fullscreen Cards
            cardElementsRef.current.forEach((cardEl, idx) => {
                if (!cardEl) return;
                
                let relativeY = (idx * stride) - offset;
                // Modulo math for infinite wrapping
                relativeY = (((relativeY % totalLoopHeight) + totalLoopHeight * 1.5) % totalLoopHeight) - totalLoopHeight / 2;
                
                cardEl.style.transform = `translateY(${relativeY}px)`;
                
                // Inner Image Parallax (Counter-movement)
                const innerImg = innerImageElementsRef.current[idx];
                if (innerImg) {
                    const parallaxY = -relativeY * 0.2;
                    innerImg.style.transform = `translateY(${parallaxY}px) scale(1.5)`;
                }
            });

            // 2. Update Minimap Preview Cards
            minimapElementsRef.current.forEach((miniEl, idx) => {
                if (!miniEl) return;
                
                let relativeY = (idx * miniStride) - miniOffset;
                relativeY = (((relativeY % miniLoopHeight) + miniLoopHeight * 1.5) % miniLoopHeight) - miniLoopHeight / 2;
                
                miniEl.style.transform = `translateY(${relativeY}px)`;
                
                const innerImg = minimapInnerImageElementsRef.current[idx];
                if (innerImg) {
                    const parallaxY = -relativeY * 0.2;
                    innerImg.style.transform = `translateY(${parallaxY}px) scale(1.5)`;
                }
            });

            // 3. Update Minimap Info Typography
            minimapInfoElementsRef.current.forEach((infoEl, idx) => {
                if (!infoEl) return;
                
                let relativeY = (idx * miniStride) - miniOffset;
                relativeY = (((relativeY % miniLoopHeight) + miniLoopHeight * 1.5) % miniLoopHeight) - miniLoopHeight / 2;
                
                infoEl.style.transform = `translateY(${relativeY}px)`;
            });

            animFrameIdRef.current = requestAnimationFrame(updatePhysics);
        };

        animFrameIdRef.current = requestAnimationFrame(updatePhysics);

        return () => {
            isRunning = false;
            if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);
        };
    }, []);

    // Handle Page Scroll to drive the vertical gallery track
    useEffect(() => {
        const handleScroll = () => {
            // Gallery Scroll Mapping
            if (!galleryScrollSectionRef.current) return;
            const sectionRect = galleryScrollSectionRef.current.getBoundingClientRect();
            
            // Total distance the section can be scrolled
            const totalScrollable = sectionRect.height - window.innerHeight;
            if (totalScrollable <= 0) return;

            // Distance scrolled *into* the pinned gallery section
            const scrolledIntoSection = -sectionRect.top;

            if (scrolledIntoSection >= 0 && scrolledIntoSection <= totalScrollable) {
                const scrollProgress = scrolledIntoSection / totalScrollable;
                
                // Map the 0-1 progress to 3 transitions (showing images 1 through 4)
                const stride = window.innerHeight;
                const totalTravel = (GALLERY_ITEMS.length - 1) * stride;
                
                targetOffsetRef.current = scrollProgress * totalTravel;
            } else if (scrolledIntoSection < 0) {
                // Ensure it rests at top if we scroll back up past the container
                targetOffsetRef.current = 0;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll, { passive: true });
        handleScroll(); // Init on mount

        return () => {
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, []);

    return (
        <section
            id="how-it-works"
            aria-label="How SHYNNE Works Gallery"
            className="relative w-full bg-[var(--color-bg-page)] text-[var(--color-text-primary)]"
        >
            <div id="how-it-works-gallery" className="sr-only" aria-hidden="true" />
            {/* ======================================================== */}
            {/* PINNED INFINITE PARALLAX GALLERY SECTION                 */}
            {/* Scroll mapping wrapper set to 220vh for 4-step sequence  */}
            {/* Negative margin causes this section to slide OVER stage 1*/}
            {/* ======================================================== */}
            <div
                ref={galleryScrollSectionRef}
                className="relative z-10 w-full h-[220vh] -mt-[50vh]"
            >
                <div className="hw-gallery-viewport">
                    
                    {/* Main Stage Cards (Rendered natively to avoid Strict Mode duplication) */}
                    <ul className="hw-project-list">
                        {GALLERY_ITEMS.map((item, index) => (
                            <li
                                key={item.id}
                                ref={(el) => { cardElementsRef.current[index] = el; }}
                                className="hw-project"
                            >
                                <img
                                    ref={(el) => { innerImageElementsRef.current[index] = el; }}
                                    src={item.imageUrl}
                                    alt={item.alt}
                                />
                            </li>
                        ))}
                    </ul>

                    {/* Minimap Interface */}
                    <div className="hw-minimap">
                        <div className="hw-minimap-wrapper">
                            
                            {/* Minimap Image Track */}
                            <div className="hw-minimap-img-preview">
                                {GALLERY_ITEMS.map((item, index) => (
                                    <div
                                        key={`mini-img-${item.id}`}
                                        ref={(el) => { minimapElementsRef.current[index] = el; }}
                                        className="hw-minimap-img-item"
                                    >
                                        <img
                                            ref={(el) => { minimapInnerImageElementsRef.current[index] = el; }}
                                            src={item.imageUrl}
                                            alt={item.alt}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Minimap Info Typography Track */}
                            <div className="hw-minimap-info-list">
                                {GALLERY_ITEMS.map((item, index) => (
                                    <div
                                        key={`mini-info-${item.id}`}
                                        ref={(el) => { minimapInfoElementsRef.current[index] = el; }}
                                        className="hw-minimap-item-info"
                                    >
                                        <div className="hw-minimap-item-info-row hw-minimap-top-row">
                                            <h3 className="hw-minimap-heading">{item.title}</h3>
                                        </div>
                                        <div className="hw-minimap-item-info-row hw-minimap-bottom-row">
                                            <p className="hw-minimap-subtext">{item.subtitle}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export const HowItWorks = HowShynneWorks;
export default HowShynneWorks;
