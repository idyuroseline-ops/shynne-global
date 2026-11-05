import { NextRequest, NextResponse } from 'next/server';

const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'shynne2026!';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { passcode } = body;

        if (!passcode || typeof passcode !== 'string') {
            return NextResponse.json(
                { error: 'Passcode is required' },
                { status: 400 }
            );
        }

        if (passcode.trim() !== ADMIN_PASSCODE) {
            return NextResponse.json(
                { error: 'Invalid access key. Please verify and try again.' },
                { status: 401 }
            );
        }

        const response = NextResponse.json({ success: true, message: 'Authenticated' });
        
        // Set secure HTTP-only cookie for 7 days
        response.cookies.set('shynne_admin_session', 'active', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: '/',
        });

        return response;
    } catch (err: any) {
        return NextResponse.json(
            { error: 'Authentication failed', details: err.message },
            { status: 500 }
        );
    }
}
