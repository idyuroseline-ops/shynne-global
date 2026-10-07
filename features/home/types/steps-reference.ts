/**
 * PRESERVED STEP REFERENCE
 * Original 4-step sequence from How-shynne-works.tsx preserved for future integration.
 */
export interface StepItem {
    id: string;
    number: string;
    title: string;
    description: string;
    tagline: string;
    screenTitle: string;
    screenSubtitle: string;
    buttonText: string;
    badgeTitle: string;
    badgeBody: string;
}

export const PRESERVED_STEPS: StepItem[] = [
    {
        id: 'scan',
        number: '01',
        title: 'Scan',
        description: 'See what your skin is showing.',
        tagline: '01 / SCAN',
        screenTitle: "Let's take a closer look.",
        screenSubtitle: 'Face a window and keep your expression relaxed.',
        buttonText: 'Begin skin scan',
        badgeTitle: 'QUIETLY CONSIDERS',
        badgeBody: 'Skin profile · climate · routine · your observations',
    },
    {
        id: 'understand',
        number: '02',
        title: 'Understand',
        description: 'Get personalised guidance shaped by your skin and climate.',
        tagline: '02 / UNDERSTAND',
        screenTitle: 'Calibrated for your climate.',
        screenSubtitle: 'Ingredients matched to your humidity zone and melanin profile.',
        buttonText: 'Explore matched actives',
        badgeTitle: 'CLIMATE ADAPTIVE',
        badgeBody: 'UV index · dew point · seasonal moisture shifts',
    },
    {
        id: 'track',
        number: '03',
        title: 'Track',
        description: 'Keep your routine, products and observations in one place.',
        tagline: '03 / TRACK',
        screenTitle: 'Your active routine cabinet.',
        screenSubtitle: 'Track product compatibility and restock cadences effortlessly.',
        buttonText: 'View routine log',
        badgeTitle: 'FORMULA HARMONY',
        badgeBody: 'Layering order · conflict warnings · usage tracking',
    },
    {
        id: 'check-in',
        number: '04',
        title: 'Check in again',
        description: 'Notice patterns and changes over time.',
        tagline: '04 / PROGRESS',
        screenTitle: 'Measure skin transformation.',
        screenSubtitle: 'Compare bi-weekly scan diagnostics with zero guesswork.',
        buttonText: 'Review progress',
        badgeTitle: 'CONTINUOUS INTELLIGENCE',
        badgeBody: 'Hydration trends · barrier resilience · pore clarity',
    },
];
