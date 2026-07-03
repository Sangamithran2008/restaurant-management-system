import type { Metadata } from 'next'
import { ResendVerification } from '@/components/auth/resend-verification'
import { AuthCard, AuthHeading } from '@/components/auth/auth-ui'

export const metadata: Metadata = { title: 'Verify Your Email' }

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>
}) {
  const { email } = await searchParams

  return (
    <AuthCard>
      <AuthHeading
        title="Verify Your Email"
        subtitle={
          email
            ? `We sent a verification link to ${email}. Click it to activate your account.`
            : 'Check your inbox for a verification link to activate your account.'
        }
      />
      <ResendVerification email={email} />
    </AuthCard>
  )
}
