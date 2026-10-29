import { NextResponse } from 'next/server';
import { getAllScans, getScansByUser, getBaselineScan, getLatestScan } from '@shynne/database';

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

