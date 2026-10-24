import { BarrierHealthStatus, MetricDeltas, QwenScanOutput, ScanRecord } from '../types/scan-progress';

const BARRIER_STATUS_LABELS: Record<BarrierHealthStatus, string> = {
    intact: 'Restored / Intact',
    mildly_impaired: 'Mildly Impaired',
    severely_damaged: 'Severely Damaged',
};

const BARRIER_HEALTH_RANKS: Record<BarrierHealthStatus, number> = {
    severely_damaged: 1,
    mildly_impaired: 2,
    intact: 3,
};

/**
 * Calculates quantitative metric deltas comparing a current scan against a baseline scan (Day 1).
 */
export function calculateMetricDeltas(
    currentScan: {
        dayNumber: number;
        hyperpigmentationIndex: number;
        barrierHealthStatus: BarrierHealthStatus;
        activeLesionCount: number;
        createdAt?: string;
    },
    baselineScan?: {
        dayNumber: number;
        hyperpigmentationIndex: number;
        barrierHealthStatus: BarrierHealthStatus;
        activeLesionCount: number;
        createdAt?: string;
    } | null
): MetricDeltas {
    // If no baseline is provided, current scan IS baseline
    if (!baselineScan || baselineScan.dayNumber === currentScan.dayNumber) {
        return {
            hyperpigmentationDiff: 0,
            hyperpigmentationPercentChange: 0,
            barrierStatusChange: {
                from: currentScan.barrierHealthStatus,
                to: currentScan.barrierHealthStatus,
                label: `Baseline Status: ${BARRIER_STATUS_LABELS[currentScan.barrierHealthStatus]}`,
                improved: false,
            },
            lesionCountDiff: 0,
            daysElapsed: 0,
            summary: 'Initial baseline scan established. Ready to track longitudinal progress.',
            insights: [
                'Day 1 baseline reference saved for 15% Ghost Overlay calibration.',
                `Initial barrier status: ${BARRIER_STATUS_LABELS[currentScan.barrierHealthStatus]}.`,
                `Track again in 24–48 hours to measure skin adaptation.`,
            ],
        };
    }

    const hyperpigmentationDiff = currentScan.hyperpigmentationIndex - baselineScan.hyperpigmentationIndex;
    const hyperpigmentationPercentChange = baselineScan.hyperpigmentationIndex > 0
        ? Math.round((hyperpigmentationDiff / baselineScan.hyperpigmentationIndex) * 100)
        : 0;

    const currentRank = BARRIER_HEALTH_RANKS[currentScan.barrierHealthStatus] || 2;
    const baseRank = BARRIER_HEALTH_RANKS[baselineScan.barrierHealthStatus] || 2;
    const improved = currentRank > baseRank;

    let barrierLabel: string;
    if (currentScan.barrierHealthStatus === baselineScan.barrierHealthStatus) {
        barrierLabel = `Maintained: ${BARRIER_STATUS_LABELS[currentScan.barrierHealthStatus]}`;
    } else {
        barrierLabel = `Shifted from ${BARRIER_STATUS_LABELS[baselineScan.barrierHealthStatus]} ➔ ${BARRIER_STATUS_LABELS[currentScan.barrierHealthStatus]}`;
    }

    const lesionCountDiff = currentScan.activeLesionCount - baselineScan.activeLesionCount;
    const daysElapsed = Math.max(1, currentScan.dayNumber - baselineScan.dayNumber);

    // Insights synthesis
    const insights: string[] = [];

    if (hyperpigmentationDiff < 0) {
        insights.push(`Hyperpigmentation Index: ${Math.abs(hyperpigmentationPercentChange)}% reduction since Day ${baselineScan.dayNumber}.`);
    } else if (hyperpigmentationDiff > 0) {
        insights.push(`Hyperpigmentation Index elevated by ${hyperpigmentationDiff} pts—check daily SPF reapplication.`);
    } else {
        insights.push(`Hyperpigmentation Index steady compared to Day ${baselineScan.dayNumber}.`);
    }

    if (improved) {
        insights.push(`Barrier Health: Noticeable recovery (${barrierLabel}).`);
    } else if (currentRank < baseRank) {
        insights.push(`Barrier stress detected—prioritize calming Cica/Ceramides and minimize harsh actives.`);
    } else {
        insights.push(`Barrier Health: Stable across ${daysElapsed} days of routine consistency.`);
    }

    if (lesionCountDiff < 0) {
        insights.push(`Active spots decreased by ${Math.abs(lesionCountDiff)} (${baselineScan.activeLesionCount} ➔ ${currentScan.activeLesionCount}).`);
    } else if (lesionCountDiff > 0) {
        insights.push(`Detected ${lesionCountDiff} new surface blemish(es); focus on gentle pore clearing.`);
    }

    const summary = hyperpigmentationDiff <= 0 && currentRank >= baseRank
        ? `Day ${currentScan.dayNumber} shows positive skin calming: hyperpigmentation down ${Math.abs(hyperpigmentationPercentChange)}% with ${currentScan.activeLesionCount} active spot(s).`
        : `Day ${currentScan.dayNumber} check-in logged. Routine calibration recommended for optimal barrier stability.`;

    return {
        hyperpigmentationDiff,
        hyperpigmentationPercentChange,
        barrierStatusChange: {
            from: baselineScan.barrierHealthStatus,
            to: currentScan.barrierHealthStatus,
            label: barrierLabel,
            improved,
        },
        lesionCountDiff,
        daysElapsed,
        summary,
        insights,
    };
}
