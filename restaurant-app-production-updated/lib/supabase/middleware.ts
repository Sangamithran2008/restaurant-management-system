import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from '@/lib/supabase/types'

// ----------------------------------------------------------------------------
// Session refresh helper, invoked from proxy.ts on every request.
// ----------------------------------------------------------------------------
// Supabase access tokens are short-lived. This function runs on every
// matched request, checks the current token, and — if it's close to
// expiry — transparently refreshes it and re-writes the session cookies
// on the response, so a user's session never silently expires mid-visit.
//
// This file intentionally contains NO route-protection / redirect logic.
// Per current Next.js guidance (and CVE-2025-29927), the request-interception
// layer is a routing/UX convenience, not a security boundary — it runs
// before your app's real auth checks, not instead of them. Every Server
// Action and Route Handler in this project independently verifies the
// user via `getCurrentUser()` (lib/supabase/server.ts) regardless of
// whether this layer ran. Treat any redirect added here as a nicety for
// logged-out users, never as the only gate on protected data.
// ----------------------------------------------------------------------------

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // Do not add logic between createServerClient and auth.getUser() — this
  // call is what actually performs the token refresh, and reordering it
  // is a common source of hard-to-debug random logouts.
  await supabase.auth.getUser()

  // IMPORTANT: return this exact response object (or a clone that copies
  // its cookies) — constructing a fresh NextResponse here without copying
  // these cookies would desync the browser and server sessions.
  return supabaseResponse
}
