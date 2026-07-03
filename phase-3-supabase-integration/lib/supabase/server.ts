import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/lib/supabase/types'

// ----------------------------------------------------------------------------
// Server Client
// ----------------------------------------------------------------------------
// Use this inside Server Components, Server Actions, and Route Handlers.
// It reads the user's session from the incoming request's cookies and, for
// Server Actions / Route Handlers, can also refresh and re-write the
// session cookie on the outgoing response.
//
// IMPORTANT (per current Supabase SSR guidance): this client's cookie
// adapter MUST use only `getAll`/`setAll` — never the old `get`/`set`/
// `remove` trio, which belonged to the deprecated `@supabase/auth-helpers-
// nextjs` package and will silently break session handling if reintroduced.
//
// A fresh client is created per request (not a module-level singleton)
// because it is bound to that request's specific cookie store.
// ----------------------------------------------------------------------------

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // `setAll` was called from a Server Component, which cannot
            // write cookies. Safe to ignore here because `proxy.ts`
            // refreshes the session and writes cookies on every request
            // that needs it.
          }
        },
      },
    },
  )
}

/**
 * Server-side session retrieval helper.
 *
 * Always use `supabase.auth.getUser()` (not `getSession()`) on the server —
 * `getUser()` re-validates the token against the Supabase Auth server on
 * every call, while `getSession()` only reads the (spoofable) local cookie
 * without verification. This distinction matters specifically in
 * server-side code that makes authorization decisions.
 *
 * Returns `null` if there is no authenticated user, rather than throwing —
 * callers decide whether that's a redirect, a 401, or a guest-allowed path.
 */
export async function getCurrentUser() {
  const supabase = await createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  return user
}
