import { NextResponse } from 'next/server';

export function proxy(request) {
  const { pathname } = request.nextUrl;

  // Protect /admin route (but not /admin/login)
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const sessionId = request.cookies.get('session_id')?.value;

    // If no session cookie, redirect to login
    if (!sessionId) {
      const loginUrl = new URL('/admin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }

    // Note: We can't verify the session in the database here in proxy
    // because Next.js Edge Runtime doesn't support better-sqlite3
    // The client-side will verify via /api/me on component mount
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
