import { NextResponse } from 'next/server';
import { getScansByUser, getBaselineScan, getLatestScan } from '@/shared/utils/db';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const userId = searchParams.get('userId');
        const type = searchParams.get('type'); // 'baseline' | 'latest' | 'all'

        if (!userId) {
            return NextResponse.json(
                { error: 'Unauthorized: userId query parameter is required to access personal scans.' },
                { status: 400 }
            );
        }

        if (type === 'baseline') {
            const baseline = await getBaselineScan(userId);
            return NextResponse.json({ success: true, data: baseline });
        }

        if (type === 'latest') {
            const latest = await getLatestScan(userId);
            return NextResponse.json({ success: true, data: latest });
        }

        const scans = await getScansByUser(userId);
        return NextResponse.json({ success: true, data: scans });
    } catch (err: any) {
        console.error('[API_SCANS_GET_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to fetch scans' }, { status: 500 });
    }
}
