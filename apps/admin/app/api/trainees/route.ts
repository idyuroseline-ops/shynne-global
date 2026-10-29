import { NextResponse } from 'next/server';
import { getAllTraineeSessions, createTraineeSession } from '@shynne/database';

export async function GET() {
    try {
        const sessions = await getAllTraineeSessions();
        return NextResponse.json({ success: true, data: sessions });
    } catch (err: any) {
        console.error('[API_TRAINEES_GET_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to fetch trainee sessions' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { traineeName, traineeRole, cohortTag } = body;

        if (!traineeName) {
            return NextResponse.json({ error: 'Trainee name is required' }, { status: 400 });
        }

        const newSession = await createTraineeSession({
            traineeName,
            traineeRole: traineeRole || 'Clinical Reviewer',
            cohortTag: cohortTag || 'General-Batch-1',
        });

        return NextResponse.json({ success: true, data: newSession });
    } catch (err: any) {
        console.error('[API_TRAINEES_POST_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to create trainee session' }, { status: 500 });
    }
}

