import { type NextRequest, NextResponse } from 'next/server'
import { type EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

// ============================================================================
// GET /auth/confirm
// ----------------------------------------------------------------------------
// The landing target for every Supabase auth email link: signup
// verification, password recovery, and (if enabled later) email-change
// confirmation. Supabase's emailed link points here with `token_hash` and
// `type` query params; this handler exchanges them for a real session via
// verifyOtp, then redirects onward.
//
// Why a Route Handler and not a Server Action: this URL is opened by
// clicking a link in an email client, i.e. a plain top-level GET navigation
// from outside the app — there is no form submission to attach a Server
// Action to.
// ============================================================================

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = searchParams.get('next') ?? '/account'

  if (token_hash && type) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({ token_hash, type })

    if (!error) {
      // type=recovery means the user clicked a "reset password" email;
      // they now have a valid session and should land on the page that
      // lets them set a new password, not directly on an account page.
      const destination = type === 'recovery' ? '/reset-password' : next
      return NextResponse.redirect(`${origin}${destination}`)
    }
  }

  // Expired, already-used, or malformed link.
  return NextResponse.redirect(`${origin}/login?error=link_expired`)
}
