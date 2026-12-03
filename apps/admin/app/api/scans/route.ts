import { NextResponse } from 'next/server';
import {
    getAllScans,
    getScansByUser,
    getBaselineScan,
    getLatestScan,
    saveScanRecord,
    uploadScanImage,
} from '@shynne/database';
import { MetricDeltas } from '@shynne/types';
import { runQwenSkinAnalysis } from '@/lib/qwen-vision';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId') || searchParams.get('traineeId') || searchParams.get('token');
        const type = searchParams.get('type');

        if (type === 'baseline' && userId) {
            const baseline = await getBaselineScan(userId);
            return NextResponse.json({ success: true, data: baseline });
        }

        if (type === 'latest' && userId) {
            const latest = await getLatestScan(userId);
            return NextResponse.json({ success: true, data: latest });
        }

        if (userId) {
            const scans = await getScansByUser(userId);
            return NextResponse.json({ success: true, data: scans });
        }

        const allScans = await getAllScans();
        return NextResponse.json({ success: true, data: allScans });
    } catch (err: any) {
        console.error('[API_ADMIN_SCANS_GET_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to fetch scans' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            userId = 'trainee-participant',
            traineeId,
            token,
            imageUrl,
            images,
            cohortTag = 'Cohort-2026-Batch-1',
            activeRegimen = [],
            concerns = ['hyperpigmentation'],
            routineSummary,
            dayNumber,
        } = body;

        // Query historical scans by traineeId, token, or userId
        const lookupKey = traineeId || token || userId;
        const existingScans = await getScansByUser(lookupKey);
        const calculatedDay = dayNumber || (existingScans.length === 0 ? 1 : (existingScans.length * 7) + 1);

        // Persist captured angles to Cloudinary when credentials are configured (safe fallback otherwise)
        const primaryImage = images?.front || imageUrl || '/images/scan-before-wide.jpg';
        const uploadAngle = async (img: unknown, tag: 'front' | 'left' | 'right') => {
            if (typeof img === 'string' && img.startsWith('data:image/')) {
                const res = await uploadScanImage(img, {
                    userId: lookupKey,
                    tag,
                    dayNumber: calculatedDay,
                });
                return res.url;
            }
            return typeof img === 'string' ? img : undefined;
        };

        const [frontUrl, leftUrl, rightUrl] = await Promise.all([
            uploadAngle(primaryImage, 'front'),
            uploadAngle(images?.left, 'left'),
            uploadAngle(images?.right, 'right'),
        ]);

        const resolvedImages = {
            ...(images || {}),
            front: frontUrl || primaryImage,
            ...(leftUrl ? { left: leftUrl } : {}),
            ...(rightUrl ? { right: rightUrl } : {}),
        };

        // Run OpenRouter Qwen Vision inference (with automatic clinical fallback if unreachable)
        const aiAnalysis = await runQwenSkinAnalysis({
            images: {
                front: resolvedImages.front || primaryImage,
                left: images?.left,
                right: images?.right,
            },
            climate: body.climate,
            concerns,
            dayNumber: calculatedDay,
            routineSummary,
        });

        const calculatedPigmentIndex = aiAnalysis.hyperpigmentationIndex;
        const calculatedBarrier = aiAnalysis.barrierHealthStatus;
        const calculatedLesions = aiAnalysis.activeLesionCount;

        // Compute longitudinal delta against baseline scan if available
        let deltas: MetricDeltas | undefined = undefined;
        if (existingScans.length > 0) {
            const baseline = existingScans[0];
            const basePigment = baseline.hyperpigmentationIndex ?? calculatedPigmentIndex;
            const diffPigment = calculatedPigmentIndex - basePigment;
            const pctPigment = basePigment > 0 ? Math.round((diffPigment / basePigment) * 100) : 0;
            const baseLesions = baseline.activeLesionCount ?? calculatedLesions;
            const diffLesions = calculatedLesions - baseLesions;
            const baseBarrier = baseline.barrierHealthStatus || 'intact';
            const daysElapsed = Math.max(1, (calculatedDay - (baseline.dayNumber || 1)));

            deltas = {
                hyperpigmentationDiff: diffPigment,
                hyperpigmentationPercentChange: pctPigment,
                barrierStatusChange: {
                    from: baseBarrier,
                    to: calculatedBarrier,
                    label: baseBarrier === calculatedBarrier ? 'Barrier status stable' : `Shifted from ${baseBarrier} ➔ ${calculatedBarrier}`,
                    improved: calculatedBarrier === 'intact' && baseBarrier !== 'intact',
                },
                lesionCountDiff: diffLesions,
                daysElapsed,
                summary: `Progress over ${daysElapsed} days: ${diffPigment <= 0 ? 'Improvement' : 'Observation'} in pigment marker (${diffPigment}%).`,
                insights: [
                    diffPigment <= 0 ? 'Melanin cluster concentration stabilized or decreased.' : 'Localized melanin activity detected.',
                    calculatedBarrier === 'intact' ? 'Lipid barrier integrity intact.' : 'Slight barrier reactivity noted.',
                ],
            };
        }

        const newRecord = await saveScanRecord({
            userId,
            traineeId,
            token,
            dayNumber: calculatedDay,
            imageUrl: resolvedImages.front,
            images: resolvedImages,
            qwenRawJson: aiAnalysis.qwenRawJson,
            hyperpigmentationIndex: calculatedPigmentIndex,
            barrierHealthStatus: calculatedBarrier,
            activeLesionCount: calculatedLesions,
            recommendedIngredients: aiAnalysis.recommendedIngredients,
            climateContext: aiAnalysis.climateContext,
            humanVerified: false, // Must be verified by clinician admin
            cohortTag,
            activeRegimen,
            annotationOverrides: {
                reviewer_notes: routineSummary ? `Reported Routine: ${routineSummary}` : undefined,
            },
            deltas,
        });

        return NextResponse.json(
            {
                success: true,
                aiSource: aiAnalysis.aiSource,
                model: aiAnalysis.model,
                data: newRecord,
            },
            { status: 201 }
        );
    } catch (err: any) {
        console.error('[API_ADMIN_SCANS_POST_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to record scan' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const body = await request.json();
        const { scanId, humanVerified, verifiedBy, reviewerNotes } = body;

        if (!scanId) {
            return NextResponse.json({ error: 'scanId is required' }, { status: 400 });
        }

        const { updateScanVerification } = await import('@shynne/database');
        const updated = await updateScanVerification(scanId, {
            humanVerified: Boolean(humanVerified),
            verifiedBy: verifiedBy || 'Clinical Reviewer',
            annotationOverrides: reviewerNotes ? { reviewer_notes: reviewerNotes } : undefined,
        });

        if (!updated) {
            return NextResponse.json({ error: 'Scan record not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: updated });
    } catch (err: any) {
        console.error('[API_ADMIN_SCANS_PATCH_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to update scan' }, { status: 500 });
    }
}

