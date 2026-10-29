import { NextRequest, NextResponse } from 'next/server';
import { getAllTrainers, createTrainer } from '@shynne/database';

export async function GET() {
    try {
        const trainers = await getAllTrainers();
        return NextResponse.json({ data: trainers });
    } catch (err) {
        console.error('[API/trainers GET]', err);
        return NextResponse.json({ error: 'Failed to fetch trainers' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, role, initials, color, cohortTags, email } = body;

        if (!name || !role || !initials) {
            return NextResponse.json({ error: 'name, role, and initials are required' }, { status: 400 });
        }

        const trainer = await createTrainer({
            name,
            role,
            initials: initials.toUpperCase().slice(0, 2),
            color: color || 'bg-indigo-500',
            cohortTags: cohortTags || [],
            email,
            isActive: true,
        });

        return NextResponse.json({ data: trainer }, { status: 201 });
    } catch (err) {
        console.error('[API/trainers POST]', err);
        return NextResponse.json({ error: 'Failed to create trainer' }, { status: 500 });
    }
}

