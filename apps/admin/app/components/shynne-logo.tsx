'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface ShynneLogoProps {
    className?: string;
    width?: number;
    height?: number;
    priority?: boolean;
    light?: boolean;
}

export function ShynneLogo({
    className = 'h-7 w-auto object-contain',
    width = 128,
    height = 47,
    priority = true,
    light = false,
}: ShynneLogoProps) {
    const [imgFailed, setImgFailed] = useState(false);
    const logoSrc = light ? '/images/shynne-logo-light.png' : '/images/shynne-logo.png';

    if (imgFailed) {
        // High-fidelity vector SVG fallback with official SHYNNE serif styling and sparkle star
        return (
            <div className={`flex items-center gap-1.5 select-none ${className}`}>
                <span
                    className={`font-serif tracking-[0.22em] font-normal text-lg sm:text-xl uppercase ${
                        light ? 'text-[#FAF8F5]' : 'text-[#1C1614]'
                    }`}
                    style={{ fontFamily: 'var(--font-noto-serif), Georgia, serif' }}
                >
                    SHYNN
                    <span className="relative inline-block">
                        E
                        <svg
                            className={`absolute -top-1 -right-2.5 w-2.5 h-2.5 ${
                                light ? 'text-[#F5D7CE]' : 'text-[#9E4D36]'
                            }`}
                            viewBox="0 0 24 24"
                            fill="currentColor"
                        >
                            <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
                        </svg>
                    </span>
                </span>
            </div>
        );
    }

    return (
        <Image
            src={logoSrc}
            alt="SHYNNE"
            width={width}
            height={height}
            className={className}
            priority={priority}
            unoptimized
            onError={() => setImgFailed(true)}
        />
    );
}

export default ShynneLogo;

