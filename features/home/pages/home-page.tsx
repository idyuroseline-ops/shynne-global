import {
    HomeHero,
    WhatWorks,
    HowShynneWorks,
    SkinManifesto,
    WatchYourChanges,
    RoutineChecks,
    Climate,
    SkinGrowth,
    AIScanPage,
    CommunityPage,
    RewardsPage,
} from "../components";
import { Footer } from "@/shared/components/layout";

export function HomePage() {
    return (
        <div className="flex flex-col min-h-screen bg-[var(--color-bg-page)] font-sans">
            <HomeHero />
            <WhatWorks />
            <SkinManifesto />
            <HowShynneWorks />
            <WatchYourChanges />
            <RoutineChecks />
            <Climate />
            <SkinGrowth />
            <AIScanPage />
            <CommunityPage />
            {/* <RewardsPage /> */}
            <Footer />
        </div>
    );
}
