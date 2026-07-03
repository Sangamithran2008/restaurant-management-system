'use client'

import { useActionState, startTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/validations/auth.schema'
import { forgotPasswordAction } from '@/actions/auth.actions'
import {
  AuthCard,
  AuthHeading,
  AuthLabel,
  AuthInput,
  FieldError,
  FormBanner,
  SubmitButton,
  AuthFooterLink,
} from '@/components/auth/auth-ui'

export function ForgotPasswordForm() {
  const [state, formAction, isPending] = useActionState(forgotPasswordAction, null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) })

  const onValid = (data: ForgotPasswordInput) => {
    const formData = new FormData()
    formData.set('email', data.email)
    startTransition(() => formAction(formData))
  }

  return (
    <AuthCard>
      <AuthHeading
        title="Reset Password"
        subtitle="Enter your email and we'll send you a reset link"
      />

      {state && (
        <FormBanner variant={state.success ? 'success' : 'error'}>
          {state.success ? state.message : state.error}
        </FormBanner>
      )}

      {!state?.success && (
        <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-5">
          <div>
            <AuthLabel htmlFor="email">Email</AuthLabel>
            <AuthInput id="email" type="email" autoComplete="email" {...register('email')} />
            <FieldError messages={errors.email ? [errors.email.message ?? ''] : undefined} />
          </div>

          <SubmitButton isPending={isPending}>Send Reset Link</SubmitButton>
        </form>
      )}

      <AuthFooterLink href="/login" label="Remembered it?" cta="Back to sign in" />
    </AuthCard>
  )
}
