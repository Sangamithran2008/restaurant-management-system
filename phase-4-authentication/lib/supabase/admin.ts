import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/lib/supabase/types'

// ----------------------------------------------------------------------------
// Admin Client (service role)
// ----------------------------------------------------------------------------
// DANGER: this client bypasses Row Level Security entirely. It authenticates
// as the Supabase project itself, not as any particular user.
//
// Hard rules:
//   1. NEVER import this file from a Client Component or any file that
//      could end up in the browser bundle — `SUPABASE_SERVICE_ROLE_KEY`
//      has no `NEXT_PUBLIC_` prefix specifically so Next.js refuses to
//      inline it into client code, but importing this module from a
//      client-executed path will still throw at runtime when the env var
//      resolves to `undefined` in the browser.
//   2. Use it only for operations that must legitimately ignore RLS:
//        - the seed script (Phase 3, Section 9)
//        - Storage uploads/deletes initiated by trusted server code
//          (admin dashboard server actions, Phase 9)
//        - Supabase Auth admin operations (e.g. creating a staff account
//          with a pre-set role, Phase 4)
//        - webhook handlers (e.g. a payment provider callback) that have
//          no user session to act as
//   3. Every other server-side data access should go through Prisma
//      directly (which talks to Postgres, independent of RLS) or the
//      regular server client (which respects RLS) — reach for the admin
//      client last, not by default.
//
// No cookies are involved here; this client is stateless and safe to
// instantiate fresh wherever it's needed, or memoize per-request.
// ----------------------------------------------------------------------------

export function createAdminClient() {
  if (typeof window !== 'undefined') {
    throw new Error(
      'createAdminClient() must never be called from the browser.',
    )
  }

  return createSupabaseClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  )
}
