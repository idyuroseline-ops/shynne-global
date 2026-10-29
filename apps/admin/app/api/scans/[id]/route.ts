import { NextResponse } from 'next/server';
import { getScanById, updateScanVerification } from '@shynne/database';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const scan = await getScanById(id);
        if (!scan) {
            return NextResponse.json({ error: 'Scan not found' }, { status: 404 });
        }
        return NextResponse.json({ success: true, data: scan });
    } catch (err: any) {
        console.error('[API_ADMIN_SCAN_BY_ID_GET_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to fetch scan' }, { status: 500 });
    }
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { humanVerified, verifiedBy, assignedTrainerId, cohortTag, activeRegimen, annotationOverrides } = body;

        const updated = await updateScanVerification(id, {
            humanVerified: Boolean(humanVerified),
            verifiedBy,
            assignedTrainerId,
            cohortTag,
            activeRegimen,
            annotationOverrides,
        });

        if (!updated) {
            return NextResponse.json({ error: 'Scan not found or failed to update' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: updated });
    } catch (err: any) {
        console.error('[API_ADMIN_SCAN_PATCH_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to update scan' }, { status: 500 });
    }
}

