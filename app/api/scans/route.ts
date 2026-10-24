import { NextResponse } from 'next/server';
import { getAllScans, getScansByUser, getBaselineScan, getLatestScan } from '@/shared/utils/db';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');
        const type = searchParams.get('type'); // 'baseline' | 'latest' | 'all'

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

        // Return all scans (e.g. for Training Studio)
        const allScans = await getAllScans();
        return NextResponse.json({ success: true, data: allScans });
    } catch (err: any) {
        console.error('[API_SCANS_GET_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to fetch scans' }, { status: 500 });
    }
}
