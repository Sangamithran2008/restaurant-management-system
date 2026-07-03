'use client'

import { useState, useTransition } from 'react'
import { resendVerificationAction } from '@/actions/auth.actions'
import { FormBanner, AuthFooterLink } from '@/components/auth/auth-ui'

export function ResendVerification({ email }: { email?: string }) {
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleResend = () => {
    if (!email) return
    startTransition(async () => {
      const result = await resendVerificationAction(email)
      setMessage({
        text: result.success ? result.message ?? 'Email sent.' : result.error,
        ok: result.success,
      })
    })
  }

  return (
    <div>
      {message && <FormBanner variant={message.ok ? 'success' : 'error'}>{message.text}</FormBanner>}

      {email && (
        <button
          type="button"
          onClick={handleResend}
          disabled={isPending}
          className="w-full rounded-md border border-neutral-700 px-4 py-2.5 font-medium text-white transition-colors hover:border-amber-500 hover:text-amber-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Sending…' : 'Resend Verification Email'}
        </button>
      )}

      <AuthFooterLink href="/login" label="Already verified?" cta="Sign in" />
    </div>
  )
}
