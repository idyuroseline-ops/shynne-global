import { NextResponse } from 'next/server';
import { endTraineeSession, acceptTraineeConsent, getTraineeSessionByToken, updateTraineeSession } from '@shynne/database';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { action, token, routine, updates } = body;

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

        if (action === 'update_routine') {
            const updated = await updateTraineeSession(id, {
                savedRoutine: routine || [],
            });
            if (!updated) {
                return NextResponse.json({ error: 'Session not found' }, { status: 404 });
            }
            return NextResponse.json({ success: true, data: updated });
        }

        if (action === 'increment_count') {
            const session = await getTraineeSessionByToken(token || '');
            const count = (session?.annotationsCount || 0) + 1;
            const updated = await updateTraineeSession(id, {
                annotationsCount: count,
            });
            return NextResponse.json({ success: true, data: updated });
        }

        if (action === 'update_session' && updates) {
            const updated = await updateTraineeSession(id, updates);
            return NextResponse.json({ success: true, data: updated });
        }

        return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
    } catch (err: any) {
        console.error('[API_TRAINEE_ACTION_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to update trainee session' }, { status: 500 });
    }
}

