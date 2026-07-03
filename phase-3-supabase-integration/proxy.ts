import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

// ----------------------------------------------------------------------------
// Next.js 16 renamed the `middleware.ts` file convention to `proxy.ts`
// (exported function renamed `middleware` -> `proxy`). This project targets
// Next.js 16.2.6, so this file uses the current convention rather than the
// deprecated one — a leftover `middleware.ts` would be silently ignored by
// the framework.
//
// Responsibility of this file: keep the Supabase session cookie fresh on
// every request. It does NOT decide who can see what — see the note in
// lib/supabase/middleware.ts for why route protection belongs in Server
// Actions / Route Handlers / layouts instead, added in Phase 4.
// ----------------------------------------------------------------------------

export async function proxy(request: NextRequest) {
  return updateSession(request)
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
