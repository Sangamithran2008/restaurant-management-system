import { NextResponse, type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

// ----------------------------------------------------------------------------
// Next.js 16 renamed the `middleware.ts` file convention to `proxy.ts`
// (exported function renamed `middleware` -> `proxy`). This project targets
// Next.js 16.2.6, so this file uses the current convention rather than the
// deprecated one — a leftover `middleware.ts` would be silently ignored by
// the framework.
//
// Responsibility of this file: keep the Supabase session cookie fresh on
// every request, plus (Phase 4) an early, UX-only redirect for obviously
// logged-out visitors hitting a protected path prefix — skips a wasted
// render before the layout's requireUser()/requireRole() would bounce them
// anyway. This is NOT the security boundary: it only checks cookie
// presence, not role, and per CVE-2025-29927 this layer can be bypassed
// entirely. lib/auth/guards.ts (called from every protected layout/Server
// Action/Route Handler) is what actually authorizes every request.
// ----------------------------------------------------------------------------

const PROTECTED_PREFIXES = ['/account', '/admin']

export async function proxy(request: NextRequest) {
  const response = await updateSession(request)

  const { pathname } = request.nextUrl
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname.startsWith(p))

  if (isProtected) {
    const hasSessionCookie = request.cookies
      .getAll()
      .some((c) => c.name.startsWith('sb-') && c.name.endsWith('-auth-token'))

    if (!hasSessionCookie) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets and image optimization
     * files, so the session is refreshed on every real page/API request
     * without doing unnecessary work on every image/font request.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
