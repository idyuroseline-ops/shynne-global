import { NextResponse } from 'next/server';
import { getScanById, updateScanAIAnalysis } from '@shynne/database';
import { runQwenSkinAnalysis } from '@/lib/qwen-vision';

/**
 * Triggers Qwen Vision AI analysis on demand from the Admin Training Studio.
 */
export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const scan = await getScanById(id);

        if (!scan) {
            return NextResponse.json({ error: 'Scan record not found' }, { status: 404 });
        }

        if (scan.humanVerified) {
            return NextResponse.json(
                { error: 'Scan is already ground-truth verified and locked.' },
                { status: 409 }
            );
        }

        const aiResult = await runQwenSkinAnalysis({
            images: {
                front: scan.images?.front || scan.imageUrl,
                left: scan.images?.left,
                right: scan.images?.right,
            },
            climate: scan.climateContext,
            dayNumber: scan.dayNumber,
            routineSummary: scan.annotationOverrides?.reviewer_notes,
        });

        const updated = await updateScanAIAnalysis(id, {
            qwenRawJson: aiResult.qwenRawJson,
            hyperpigmentationIndex: aiResult.hyperpigmentationIndex,
            barrierHealthStatus: aiResult.barrierHealthStatus,
            activeLesionCount: aiResult.activeLesionCount,
            recommendedIngredients: aiResult.recommendedIngredients,
            climateContext: aiResult.climateContext,
        });

        return NextResponse.json({
            success: true,
            aiSource: aiResult.aiSource,
            model: aiResult.model,
            data: updated,
        });
    } catch (err: any) {
        console.error('[API_ADMIN_SCAN_ANALYZE_ERROR]', err);
        return NextResponse.json(
            { error: err?.message || 'Failed to run AI vision analysis' },
            { status: 500 }
        );
    }
}
