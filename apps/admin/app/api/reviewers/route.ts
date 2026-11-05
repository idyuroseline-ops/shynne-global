import { NextResponse } from 'next/server';
import {
    getAllReviewers,
    getReviewerByToken,
    createReviewer,
    updateReviewer,
    deleteReviewer,
} from '@shynne/database';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const token = searchParams.get('token');

        if (token) {
            const reviewer = await getReviewerByToken(token);
            if (!reviewer) {
                return NextResponse.json({ error: 'Reviewer token invalid or deactivated' }, { status: 404 });
            }
            return NextResponse.json({ success: true, data: reviewer });
        }

        const reviewers = await getAllReviewers();
        return NextResponse.json({ success: true, data: reviewers });
    } catch (err: any) {
        console.error('[API_REVIEWERS_GET_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to fetch reviewers' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, title, email, assignedCohorts } = body;

        if (!name || !name.trim()) {
            return NextResponse.json({ error: 'Reviewer name is required' }, { status: 400 });
        }

        const newReviewer = await createReviewer({
            name: name.trim(),
            title: title || 'Clinical Evaluator',
            email: email?.trim(),
            assignedCohorts: assignedCohorts || ['Cohort-2026-Batch-1'],
        });

        return NextResponse.json({ success: true, data: newReviewer });
    } catch (err: any) {
        console.error('[API_REVIEWERS_POST_ERROR]', err);
        return NextResponse.json({ error: err?.message || 'Failed to create reviewer' }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const body = await request.json();
        const { id, updates } = body;

        if (!id) {
            return NextResponse.json({ error: 'Reviewer ID is required' }, { status: 400 });
        }

        const updated = await updateReviewer(id, updates);
        if (!updated) {
            return NextResponse.json({ error: 'Reviewer not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, data: updated });
    } catch (err: any) {
        return NextResponse.json({ error: err?.message || 'Failed to update reviewer' }, { status: 500 });
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json({ error: 'Reviewer ID is required' }, { status: 400 });
        }

        const success = await deleteReviewer(id);
        return NextResponse.json({ success });
    } catch (err: any) {
        return NextResponse.json({ error: err?.message || 'Failed to delete reviewer' }, { status: 500 });
    }
}
