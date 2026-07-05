'use client'

import { useActionState, startTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { resetPasswordSchema, type ResetPasswordInput } from '@/lib/validations/auth.schema'
import { resetPasswordAction } from '@/actions/auth.actions'
import {
  AuthCard,
  AuthHeading,
  AuthLabel,
  AuthInput,
  FieldError,
  FormBanner,
  SubmitButton,
} from '@/components/auth/auth-ui'

export function ResetPasswordForm() {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) })

  const onValid = (data: ResetPasswordInput) => {
    const formData = new FormData()
    formData.set('password', data.password)
    formData.set('confirmPassword', data.confirmPassword)
    startTransition(() => formAction(formData))
  }

  if (state?.success) {
    return (
      <AuthCard>
        <AuthHeading title="Password Updated" />
        <FormBanner variant="success">{state.message}</FormBanner>
        <a
          href="/login"
          className="mt-2 block w-full rounded-md bg-amber-500 px-4 py-2.5 text-center font-medium text-black hover:bg-amber-400"
        >
          Go to Sign In
        </a>
      </AuthCard>
    )
  }

  return (
    <AuthCard>
      <AuthHeading title="Set New Password" subtitle="Choose a strong password for your account" />

      {state && !state.success && <FormBanner variant="error">{state.error}</FormBanner>}

      <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-5">
        <div>
          <AuthLabel htmlFor="password">New Password</AuthLabel>
          <AuthInput id="password" type="password" autoComplete="new-password" {...register('password')} />
          <FieldError messages={errors.password ? [errors.password.message ?? ''] : undefined} />
        </div>

        <div>
          <AuthLabel htmlFor="confirmPassword">Confirm New Password</AuthLabel>
          <AuthInput id="confirmPassword" type="password" autoComplete="new-password" {...register('confirmPassword')} />
          <FieldError messages={errors.confirmPassword ? [errors.confirmPassword.message ?? ''] : undefined} />
        </div>

        <SubmitButton isPending={isPending}>Update Password</SubmitButton>
      </form>
    </AuthCard>
  )
}
