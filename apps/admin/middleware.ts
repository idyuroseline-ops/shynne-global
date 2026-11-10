import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
    const { pathname, searchParams } = req.nextUrl;

    // 1. Allow static Next.js assets, public images, icons, and auth API endpoints
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/images') ||
        pathname.startsWith('/icons') ||
        pathname.startsWith('/api/auth') ||
        pathname === '/favicon.ico' ||
        pathname === '/icon.png' ||
        /\.(png|jpg|jpeg|gif|webp|svg|ico)$/i.test(pathname)
    ) {
        return NextResponse.next();
    }

    // 2. Allow participant onboarding flow (token-authenticated)
    if (pathname.startsWith('/train/session')) {
        return NextResponse.next();
    }

    // 3. Allow clinical reviewer portal (token-authenticated)
    if (pathname.startsWith('/review')) {
        return NextResponse.next();
    }

    // 4. Allow public token verification queries
    if (pathname === '/api/trainees' && req.method === 'GET' && searchParams.has('token')) {
        return NextResponse.next();
    }
    if (pathname === '/api/reviewers' && req.method === 'GET' && searchParams.has('token')) {
        return NextResponse.next();
    }

    // 5. Allow login page
    if (pathname === '/login') {
        const session = req.cookies.get('shynne_admin_session');
        if (session && session.value === 'active') {
            return NextResponse.redirect(new URL('/', req.url));
        }
        return NextResponse.next();
    }

    // 6. Protect all other admin routes & APIs
    const session = req.cookies.get('shynne_admin_session');
    if (!session || session.value !== 'active') {
        // If it's an API route, return 401 Unauthorized
        if (pathname.startsWith('/api/')) {
            return NextResponse.json({ error: 'Unauthorized: Admin session required' }, { status: 401 });
        }
        // If it's a page, redirect to /login
        const loginUrl = new URL('/login', req.url);
        loginUrl.searchParams.set('next', pathname);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
