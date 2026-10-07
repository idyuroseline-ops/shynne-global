import {
    HomeHero,
    SecondPage,
    HowShynneWorks,
    AttentionPage,
    RoutineChecks,
    ClimatePage,
    OfferingPage,
    AIScanPage,
    CommunityPage,
    RewardsPage,
    FooterPage,
} from "../components";

export function HomePage() {
    return (
        <div className="flex flex-col min-h-screen bg-[var(--color-bg-page)] font-sans">
            <HomeHero />
            <SecondPage />
            <HowShynneWorks />
            <AttentionPage />
            <RoutineChecks />
            <ClimatePage />
            <OfferingPage />
            <AIScanPage />
            <CommunityPage />
            <RewardsPage />
            <FooterPage />
        </div>
    );
}
