import { getAllScans, getAllTraineeSessions, getAllIngestedProducts } from '@shynne/database';
import { DashboardClient } from './dashboard-client';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardOverviewPage() {
    let scans: any[] = [];
    let trainees: any[] = [];
    let products: any[] = [];

    try {
        scans = await getAllScans();
        trainees = await getAllTraineeSessions();
        products = await getAllIngestedProducts();
    } catch (err) {
        console.error('Error fetching admin overview data:', err);
    }

    return (
        <DashboardClient
            scans={scans}
            trainees={trainees}
            products={products}
        />
    );
}
