import { NextResponse } from 'next/server';
import { getAllTraineeSessions, createTraineeSession, getTraineeSessionByToken } from '@shynne/database';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const token = searchParams.get('token');

        if (token) {
            const session = await getTraineeSessionByToken(token);
            if (!session) {
                return NextResponse.json({ error: 'Session not found' }, { status: 404 });
            }
            return NextResponse.json({ success: true, data: session });
        }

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
        const { traineeName, traineeRole, cohortTag, category } = body;

        if (!traineeName) {
            return NextResponse.json({ error: 'Trainee name is required' }, { status: 400 });
        }

        const newSession = await createTraineeSession({
            traineeName,
            traineeRole: traineeRole || 'Study Participant',
            cohortTag: cohortTag || 'General-Batch-1',
            category: category || 'general',
        });

        return NextResponse.json({ success: true, data: newSession });
    } catch (err: any) {
        console.error('[API_TRAINEES_POST_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to create trainee session' }, { status: 500 });
    }
}

