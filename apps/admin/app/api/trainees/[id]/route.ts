import { NextResponse } from 'next/server';
import { endTraineeSession, acceptTraineeConsent, getTraineeSessionByToken } from '@shynne/database';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { action, token } = body;

        if (action === 'end_session') {
            const ended = await endTraineeSession(id);
            if (!ended) {
                return NextResponse.json({ error: 'Session not found' }, { status: 404 });
            }
            return NextResponse.json({ success: true, data: ended });
        }

        if (action === 'accept_consent' && token) {
            const accepted = await acceptTraineeConsent(token);
            if (!accepted) {
                return NextResponse.json({ error: 'Invalid session token' }, { status: 404 });
            }
            return NextResponse.json({ success: true, data: accepted });
        }

        return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    } catch (err: any) {
        console.error('[API_TRAINEE_ACTION_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to update trainee session' }, { status: 500 });
    }
}

