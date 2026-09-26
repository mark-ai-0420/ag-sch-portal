import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import { AUTH_COOKIE_NAME, parseSession, parseSessionWebCrypto } from '@/lib/auth/session';
import { findDemoAccount } from '@/lib/auth/demo-users';
import { UserRole } from '@/types/database';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Update/refresh Supabase session
  const { supabaseResponse, user } = await updateSession(request);

  // 2. Determine authentication state and user role
  let isAuthenticated = false;
  let role: UserRole | null = null;

  if (user) {
    isAuthenticated = true;
    role =
      (user.app_metadata?.role as UserRole) ||
      (user.user_metadata?.role as UserRole) ||
      findDemoAccount(user.email || '')?.role ||
      'teacher';
  } else {
    // Check fallback / demo session cookie (WebCrypto for Edge runtime, with sync fallback)
    const sessionCookie = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    if (sessionCookie) {
      const parsed = (await parseSessionWebCrypto(sessionCookie)) || parseSession(sessionCookie);
      if (parsed?.role) {
        isAuthenticated = true;
        role = parsed.role;
      }
    }
  }

  // Helper to preserve refreshed cookies on redirect responses
  const createRedirectResponse = (targetUrl: URL | string, statusCode: number = 307) => {
    const redirectRes = NextResponse.redirect(targetUrl, statusCode);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectRes.cookies.set(cookie.name, cookie.value, cookie);
    });
    return redirectRes;
  };

  const currentPathWithQuery = pathname + request.nextUrl.search;
  const loginUrlWithRedirect = new URL(
    `/login?redirect=${encodeURIComponent(currentPathWithQuery)}`,
    request.url
  );
  const unauthorizedUrl = new URL('/unauthorized', request.url);

  // 3. Strict Role-based Route Protection
  // Teacher Workspace: Only users with role 'teacher' or 'admin'
  if (pathname === '/teacher' || pathname.startsWith('/teacher/')) {
    if (!isAuthenticated) {
      return createRedirectResponse(loginUrlWithRedirect, 307);
    }
    if (role !== 'teacher' && role !== 'admin') {
      return createRedirectResponse(unauthorizedUrl, 307);
    }
  }

  // Parent Workspace: Only users with role 'parent'
  if (pathname === '/parent' || pathname.startsWith('/parent/')) {
    if (!isAuthenticated) {
      return createRedirectResponse(loginUrlWithRedirect, 307);
    }
    if (role !== 'parent') {
      return createRedirectResponse(unauthorizedUrl, 307);
    }
  }

  // Admin Workspace: Only users with role 'admin', EXCEPT /admin/students/:id which also allows 'teacher'
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    if (!isAuthenticated) {
      return createRedirectResponse(loginUrlWithRedirect, 307);
    }
    // Allow teachers to view student learner profiles under /admin/students/:id
    if (pathname.startsWith('/admin/students/')) {
      if (role !== 'admin' && role !== 'teacher') {
        return createRedirectResponse(unauthorizedUrl, 307);
      }
    } else if (role !== 'admin') {
      return createRedirectResponse(unauthorizedUrl, 307);
    }
  }

  // Login Route: If already authenticated, redirect to respective home dashboard
  if (pathname === '/login') {
    if (isAuthenticated && role) {
      let homeDashboard = '/teacher/dashboard';
      if (role === 'parent') homeDashboard = '/parent/dashboard';
      else if (role === 'admin') homeDashboard = '/admin/dashboard';

      return createRedirectResponse(new URL(homeDashboard, request.url), 307);
    }
  }

  // Return the Supabase response with session cookies propagated
  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images/assets with extensions
     */
    '/((?!_next/static|_next/image|favicon.ico|api/auth/session|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
