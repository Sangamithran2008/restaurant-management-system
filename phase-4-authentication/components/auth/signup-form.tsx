'use client'

import { useActionState, startTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signupSchema, type SignupInput } from '@/lib/validations/auth.schema'
import { signUpAction } from '@/actions/auth.actions'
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

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signUpAction, null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({ resolver: zodResolver(signupSchema) })

  const onValid = (data: SignupInput) => {
    const formData = new FormData()
    formData.set('name', data.name)
    formData.set('email', data.email)
    formData.set('phone', data.phone ?? '')
    formData.set('password', data.password)
    formData.set('confirmPassword', data.confirmPassword)
    formData.set('website', '') // honeypot: legitimate submissions leave it empty
    startTransition(() => formAction(formData))
  }

  if (state?.success) {
    return (
      <AuthCard>
        <AuthHeading title="Check Your Email" />
        <FormBanner variant="success">{state.message}</FormBanner>
        <AuthFooterLink href="/login" label="Already verified?" cta="Sign in" />
      </AuthCard>
    )
  }

  return (
    <AuthCard>
      <AuthHeading title="Create Account" subtitle="Join us for an exceptional experience" />

      {state && !state.success && <FormBanner variant="error">{state.error}</FormBanner>}

      <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-5">
        {/* Honeypot — visually and semantically hidden from real users, not just via CSS display:none (which some bots skip). */}
        <div className="absolute -left-[9999px]" aria-hidden="true">
          <label htmlFor="website">Leave this field empty</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div>
          <AuthLabel htmlFor="name">Full Name</AuthLabel>
          <AuthInput id="name" type="text" autoComplete="name" {...register('name')} />
          <FieldError messages={errors.name ? [errors.name.message ?? ''] : state?.success === false ? state.fieldErrors?.name : undefined} />
        </div>

        <div>
          <AuthLabel htmlFor="email">Email</AuthLabel>
          <AuthInput id="email" type="email" autoComplete="email" {...register('email')} />
          <FieldError messages={errors.email ? [errors.email.message ?? ''] : state?.success === false ? state.fieldErrors?.email : undefined} />
        </div>

        <div>
          <AuthLabel htmlFor="phone">Phone (optional)</AuthLabel>
          <AuthInput id="phone" type="tel" autoComplete="tel" placeholder="+1 555 555 5555" {...register('phone')} />
          <FieldError messages={errors.phone ? [errors.phone.message ?? ''] : undefined} />
        </div>

        <div>
          <AuthLabel htmlFor="password">Password</AuthLabel>
          <AuthInput id="password" type="password" autoComplete="new-password" {...register('password')} />
          <FieldError messages={errors.password ? [errors.password.message ?? ''] : undefined} />
        </div>

        <div>
          <AuthLabel htmlFor="confirmPassword">Confirm Password</AuthLabel>
          <AuthInput id="confirmPassword" type="password" autoComplete="new-password" {...register('confirmPassword')} />
          <FieldError messages={errors.confirmPassword ? [errors.confirmPassword.message ?? ''] : undefined} />
        </div>

        <SubmitButton isPending={isPending}>Create Account</SubmitButton>

        <p className="text-center text-xs text-neutral-600">
          By creating an account you agree to our{' '}
          <a href="/terms-and-conditions" className="underline hover:text-neutral-400">Terms</a> and{' '}
          <a href="/privacy-policy" className="underline hover:text-neutral-400">Privacy Policy</a>.
        </p>
      </form>

      <AuthFooterLink href="/login" label="Already have an account?" cta="Sign in" />
    </AuthCard>
  )
}
