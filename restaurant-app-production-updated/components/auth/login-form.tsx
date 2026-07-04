'use client'

import { useActionState, startTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginInput } from '@/lib/validations/auth.schema'
import { signInAction } from '@/actions/auth.actions'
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

export function LoginForm({ next }: { next?: string }) {
  const [state, formAction, isPending] = useActionState(signInAction, null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) })

  // React Hook Form validates client-side first (instant feedback, no
  // round trip for a typo'd email); only a valid shape is ever submitted
  // to the Server Action, which re-validates the same schema server-side
  // regardless — the client check is UX, not the security boundary.
  const onValid = (data: LoginInput) => {
    const formData = new FormData()
    formData.set('email', data.email)
    formData.set('password', data.password)
    if (next) formData.set('next', next)
    startTransition(() => formAction(formData))
  }

  return (
    <AuthCard>
      <AuthHeading title="Welcome Back" subtitle="Sign in to your account" />

      {state && !state.success && <FormBanner variant="error">{state.error}</FormBanner>}

      <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-5">
        <div>
          <AuthLabel htmlFor="email">Email</AuthLabel>
          <AuthInput
            id="email"
            type="email"
            autoComplete="email"
            {...register('email')}
          />
          <FieldError messages={errors.email ? [errors.email.message ?? ''] : undefined} />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <AuthLabel htmlFor="password">Password</AuthLabel>
            <a href="/forgot-password" className="mb-1.5 text-xs text-amber-500 hover:text-amber-400">
              Forgot password?
            </a>
          </div>
          <AuthInput
            id="password"
            type="password"
            autoComplete="current-password"
            {...register('password')}
          />
          <FieldError messages={errors.password ? [errors.password.message ?? ''] : undefined} />
        </div>

        <SubmitButton isPending={isPending}>Sign In</SubmitButton>
      </form>

      <AuthFooterLink href="/signup" label="Don't have an account?" cta="Create one" />
    </AuthCard>
  )
}
