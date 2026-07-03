import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/supabase/server'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const metadata: Metadata = { title: 'Set New Password' }

// This page is intentionally NOT under app/(auth) — that group redirects
// already-authenticated users away, but a user arriving here via the
// password-recovery email link IS authenticated (app/auth/confirm just
// established a recovery session for them). This page requires a session
// too, just for the opposite reason: no session means the link was never
// clicked / already expired, so we send them back to request a new one.
export default async function ResetPasswordPage() {
  const user = await getCurrentUser()
  if (!user) {
    redirect('/forgot-password?error=link_expired')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      <ResetPasswordForm />
    </div>
  )
}
