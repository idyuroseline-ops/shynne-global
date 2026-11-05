import { NextResponse } from 'next/server';
import { getAllScans, getScansByUser, getBaselineScan, getLatestScan, saveScanRecord } from '@shynne/database';
import { ScanRecord, QwenScanOutput } from '@shynne/types';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');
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
            imageUrl = '/images/scan-before-wide.jpg',
            images,
            cohortTag = 'Cohort-2026-Batch-1',
            activeRegimen = [],
            concerns = ['hyperpigmentation'],
            routineSummary,
            dayNumber,
        } = body;

        // Count previous scans for this user to calculate progressive day number
        const existingScans = await getScansByUser(userId);
        const calculatedDay = dayNumber || (existingScans.length === 0 ? 1 : (existingScans.length * 7) + 1);

        // Pre-populate realistic AI initial inference
        const defaultRawJson: QwenScanOutput = {
            hyperpigmentation_index: 48,
            hyperpigmentation_regions: [
                {
                    id: `anno_ai_hp_${Date.now()}`,
                    label: 'Solar Lentigo / Sun Spot',
                    type: 'hyperpigmentation',
                    x: 35,
                    y: 42,
                    width: 14,
                    height: 12,
                    severity: 'moderate',
                    confidence: 0.94,
                },
                {
                    id: `anno_ai_red_${Date.now()}`,
                    label: 'Cheek Barrier Redness',
                    type: 'barrier_redness',
                    x: 52,
                    y: 50,
                    width: 16,
                    height: 14,
                    severity: 'mild',
                    confidence: 0.89,
                },
            ],
            barrier_health_status: 'mildly_impaired',
            active_lesion_count: 2,
            recommended_ingredients: ['Azelaic Acid 10%', 'Niacinamide 3%', 'Ceramides NP'],
            climate_context: {
                temp: '24°C',
                humidity: '65%',
                zone: 'Temperate / Urban',
            },
            skinType: {
                friendlyName: 'Combination, Barrier-Sensitive',
                simpleSummary: 'Mild redness across mid-face with localised post-inflammatory pigmentation.',
            },
        };

        const newRecord = await saveScanRecord({
            userId,
            dayNumber: calculatedDay,
            imageUrl,
            images: images || { front: imageUrl },
            qwenRawJson: defaultRawJson,
            hyperpigmentationIndex: 48,
            barrierHealthStatus: 'mildly_impaired',
            activeLesionCount: 2,
            recommendedIngredients: defaultRawJson.recommended_ingredients,
            climateContext: defaultRawJson.climate_context,
            humanVerified: false, // Must be verified by clinician admin
            cohortTag,
            activeRegimen,
            annotationOverrides: {
                reviewer_notes: routineSummary ? `Reported Routine: ${routineSummary}` : undefined,
            },
        });

        return NextResponse.json({ success: true, data: newRecord }, { status: 201 });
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

