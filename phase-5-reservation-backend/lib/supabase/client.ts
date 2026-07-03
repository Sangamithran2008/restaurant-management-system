import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/lib/supabase/types'

// ----------------------------------------------------------------------------
// Browser Client
// ----------------------------------------------------------------------------
// Use this ONLY inside Client Components ('use client'). It reads/writes
// the Supabase session via document.cookie and is safe to call from
// anywhere in the browser — it only ever holds the public anon key, whose
// privileges are entirely defined by the RLS policies in Section 7.
//
// Typical use: real-time subscriptions, client-side auth state (onAuthStateChange),
// or calling supabase.auth.signOut() from a header component.
// For anything that reads/writes application data, prefer a Server Action
// or Route Handler using the server client instead — keeps business logic
// off the client bundle.
// ----------------------------------------------------------------------------

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
