import { NextResponse } from 'next/server';
import { getScanById } from '@/shared/utils/db';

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
        console.error('[API_SCAN_BY_ID_GET_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to fetch scan' }, { status: 500 });
    }
}

// Modifying clinical annotations or ground-truth verification is strictly prohibited on the consumer web app.
// Clinical edits must be performed via the isolated apps/admin Training Studio.
export async function PATCH() {
    return NextResponse.json(
        { error: 'Method Not Allowed: Scan annotation updates must be performed via the Clinical Admin Training Studio.' },
        { status: 405 }
    );
}
