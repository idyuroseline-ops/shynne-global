import { getAllScans, getAllTraineeSessions, getAllIngestedProducts } from '@shynne/database';
import { DashboardClient } from './dashboard-client';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardOverviewPage() {
    const scans = await getAllScans();
    const trainees = await getAllTraineeSessions();
    const products = await getAllIngestedProducts();

    return (
        <DashboardClient
            scans={scans}
            trainees={trainees}
            products={products}
        />
    );
}
