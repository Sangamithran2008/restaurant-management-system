'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { roleHomePath } from '@/lib/auth/rbac'
import {
  signupSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '@/lib/validations/auth.schema'

// ============================================================================
// Auth Server Actions
// ----------------------------------------------------------------------------
// Every action re-validates with Zod server-side (never trusts the client
// form, even though React Hook Form already validated it there) and returns
// a plain serializable result — never throws for expected failure cases —
// so the calling Client Component can show the error inline without an
// error boundary.
// ============================================================================

export type ActionResult =
  | { success: true; message?: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

async function getSiteUrl() {
  // Prefer the configured canonical URL; fall back to the actual request
  // host so email links still work correctly in preview deployments.
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL
  const h = await headers()
  const host = h.get('host')
  const protocol = host?.startsWith('localhost') ? 'http' : 'https'
  return `${protocol}://${host}`
}

// ----------------------------------------------------------------------------
// Signup
// ----------------------------------------------------------------------------
export async function signUpAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
    website: formData.get('website'), // honeypot
  }

  const parsed = signupSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  // Honeypot tripped — pretend success so the bot doesn't learn anything,
  // but never actually create an account.
  if (parsed.data.website) {
    return { success: true, message: 'Check your email to verify your account.' }
  }

  const { name, email, phone, password } = parsed.data
  const supabase = await createClient()
  const siteUrl = await getSiteUrl()

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Consumed by the handle_new_user() trigger
      // (supabase/sql/001_auth_trigger.sql) to seed public.users.name.
      data: { name },
      emailRedirectTo: `${siteUrl}/auth/confirm?next=/account`,
    },
  })

  if (error) {
    // Supabase deliberately returns a generic-sounding message for
    // "email already registered" in some configurations; surface a
    // consistent, non-enumerating message either way is safer, but
    // Supabase's own copy is already reasonable here, so pass it through
    // except for rate limiting, which gets a clearer message.
    if (error.status === 429) {
      return { success: false, error: 'Too many attempts. Please try again in a few minutes.' }
    }
    return { success: false, error: error.message }
  }

  // Persist phone separately — Supabase's `phone` field is reserved for
  // phone-based auth, so we store it on the profile row via Prisma once
  // the trigger has created it. Best-effort: signup must not fail if this
  // update fails (rare race with trigger timing), so this is fire-and-forget
  // with a swallowed error rather than blocking the response.
  if (phone) {
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (user) {
      await prisma.user
        .update({ where: { id: user.id }, data: { phone } })
        .catch(() => {})
    }
  }

  return {
    success: true,
    message: 'Account created. Please check your email to verify your address before signing in.',
  }
}

// ----------------------------------------------------------------------------
// Login
// ----------------------------------------------------------------------------
export async function signInAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const raw = {
    email: formData.get('email'),
    password: formData.get('password'),
  }
  const redirectParam = formData.get('next')
  const nextPath = typeof redirectParam === 'string' && redirectParam.startsWith('/') ? redirectParam : null

  const parsed = loginSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data)

  if (error) {
    // Generic message regardless of "wrong password" vs "no such user" —
    // do not let this endpoint be used to enumerate registered emails.
    if (error.status === 429) {
      return { success: false, error: 'Too many attempts. Please try again in a few minutes.' }
    }
    return { success: false, error: 'Invalid email or password.' }
  }

  const profile = await prisma.user.findUnique({
    where: { id: data.user.id },
    select: { role: true, isActive: true, deletedAt: true },
  })

  if (!profile || profile.deletedAt || !profile.isActive) {
    await supabase.auth.signOut()
    return {
      success: false,
      error: 'This account is no longer active. Please contact support.',
    }
  }

  redirect(nextPath ?? roleHomePath(profile.role))
}

// ----------------------------------------------------------------------------
// Logout
// ----------------------------------------------------------------------------
export async function signOutAction(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

// ----------------------------------------------------------------------------
// Forgot Password
// ----------------------------------------------------------------------------
export async function forgotPasswordAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse({ email: formData.get('email') })
  if (!parsed.success) {
    return {
      success: false,
      error: 'Enter a valid email address.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()
  const siteUrl = await getSiteUrl()

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${siteUrl}/auth/confirm?type=recovery&next=/reset-password`,
  })

  // Always return the same success message whether or not the email
  // exists — this endpoint must not be usable to enumerate accounts.
  if (error && error.status === 429) {
    return { success: false, error: 'Too many attempts. Please try again in a few minutes.' }
  }

  return {
    success: true,
    message: "If an account exists for that email, we've sent a password reset link.",
  }
}

// ----------------------------------------------------------------------------
// Reset Password
// ----------------------------------------------------------------------------
// Requires an active "recovery" session, established by app/auth/confirm's
// route handler after the user clicks the emailed link — there is no email/
// token argument here because supabase.auth.updateUser() operates on
// whatever session is currently in the request's cookies.
export async function resetPasswordAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  })
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const supabase = await createClient()

  // Defense in depth: updateUser would fail anyway without a session, but
  // checking explicitly lets us show a clear "link expired" message
  // instead of a raw Supabase error string.
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return {
      success: false,
      error: 'Your reset link has expired. Please request a new one.',
    }
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password })
  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, message: 'Password updated. You can now sign in.' }
}

// ----------------------------------------------------------------------------
// Resend Verification Email
// ----------------------------------------------------------------------------
export async function resendVerificationAction(email: string): Promise<ActionResult> {
  const parsed = forgotPasswordSchema.safeParse({ email }) // same shape: just an email
  if (!parsed.success) {
    return { success: false, error: 'Enter a valid email address.' }
  }

  const supabase = await createClient()
  const siteUrl = await getSiteUrl()

  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: parsed.data.email,
    options: { emailRedirectTo: `${siteUrl}/auth/confirm?next=/account` },
  })

  if (error && error.status === 429) {
    return { success: false, error: 'Too many attempts. Please try again in a few minutes.' }
  }

  return { success: true, message: 'If that account needs verifying, a new email is on its way.' }
}
