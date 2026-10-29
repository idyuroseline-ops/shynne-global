'use client';

import React, { useEffect, useRef } from 'react';

export function SkinManifesto() {
    const manifestoRef = useRef<HTMLDivElement>(null);
    const manifestoContentRef = useRef<HTMLDivElement>(null);

    // Handle Page Scroll to drive the receding animation
    useEffect(() => {
        const handleScroll = () => {
            if (manifestoRef.current && manifestoContentRef.current) {
                const mRect = manifestoRef.current.getBoundingClientRect();
                if (mRect.top <= 0) {
                    const overlapProgress = Math.min(1, Math.max(0, -mRect.top / (window.innerHeight * 0.75)));
                    const scale = 1 - overlapProgress * 0.08;
                    const opacity = Math.max(0, 1 - overlapProgress * 1.2);
                    manifestoContentRef.current.style.transform = `scale(${scale})`;
                    manifestoContentRef.current.style.opacity = `${opacity}`;
                } else {
                    manifestoContentRef.current.style.transform = 'scale(1)';
                    manifestoContentRef.current.style.opacity = '1';
                }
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
            id="skin-manifesto"
            aria-label="Start With Your Skin"
            className="relative w-full bg-[var(--color-espresso)] text-[var(--color-ivory)]"
        >
            <div ref={manifestoRef} className="relative w-full h-[150vh]">
                <div className="sticky top-0 h-screen w-full flex flex-col items-center justify-center text-center px-6 sm:px-10 z-0 overflow-hidden bg-[var(--color-espresso)]">

                    <div
                        ref={manifestoContentRef}
                        className="relative z-10 max-w-4xl mx-auto flex flex-col items-center will-change-transform"
                    >

                        <h2 className="font-serif text-[42px] sm:text-6xl md:text-7xl lg:text-[82px] font-normal leading-[1.04] tracking-[-0.025em] text-[var(--color-ivory)] mb-6 sm:mb-8">
                            A Different Way To Approach Skincare
                        </h2>

                        <p className="font-sans text-base sm:text-lg md:text-[19px] text-[var(--color-ivory)]/75 max-w-2xl mx-auto leading-relaxed font-normal">
                            SHYNNE helps you understand your skin, explore ingredients that may suit
                            your needs, and build a routine around what you learn.
                        </p>

                    </div>
                </div>
            </div>
        </section>
    );
}

export default SkinManifesto;
