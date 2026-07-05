import 'server-only'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { getCurrentUser } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { hasAnyRole, hasMinimumRole } from '@/lib/auth/rbac'
import type { UserRole } from '@prisma/client'

// ============================================================================
// Server-Side Auth Guards
// ----------------------------------------------------------------------------
// These are the REAL security boundary for this app (see the note in
// lib/supabase/middleware.ts — proxy.ts only refreshes cookies, it never
// authorizes). Every protected Server Component layout, Server Action, and
// Route Handler must call one of these directly; never rely on the client
// having hidden a link, and never rely on proxy.ts having redirected.
//
// Role is read from public.users (via Prisma), NOT from Supabase
// user_metadata/app_metadata — the trigger in 001_auth_trigger.sql and the
// privilege-escalation trigger in 002_rls_policies.sql make public.users
// the authoritative, tamper-resistant source of role for this project.
// ============================================================================

export type AuthenticatedProfile = {
  id: string
  email: string
  name: string | null
  role: UserRole
  isActive: boolean
  emailVerified: boolean
  avatarUrl: string | null
}

/**
 * Fetches the current Supabase auth user AND their application profile
 * (role, active status) in one pass. `cache()`-wrapped so multiple guards
 * in the same request (e.g. a layout + a nested page) don't each hit the
 * Supabase Auth server and Postgres independently.
 *
 * Returns `null` if there is no session, no matching profile row, or the
 * account has been deactivated/soft-deleted — callers treat all three
 * identically: "not a valid authenticated user right now."
 */
export const getAuthenticatedProfile = cache(
  async (): Promise<AuthenticatedProfile | null> => {
    const authUser = await getCurrentUser()
    if (!authUser) return null

    const profile = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        emailVerified: true,
        avatarUrl: true,
        deletedAt: true,
      },
    })

    if (!profile || profile.deletedAt || !profile.isActive) return null

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      role: profile.role,
      isActive: profile.isActive,
      emailVerified: profile.emailVerified,
      avatarUrl: profile.avatarUrl,
    }
  },
)

/**
 * Use in a protected layout/page/Server Action. Redirects to /login
 * (preserving the original destination via `next`) if unauthenticated.
 */
export async function requireUser(
  redirectTo = '/login',
): Promise<AuthenticatedProfile> {
  const profile = await getAuthenticatedProfile()
  if (!profile) {
    redirect(redirectTo)
  }
  return profile
}

/**
 * Use in an admin/staff layout or a privileged Server Action. Requires
 * authentication AND that the user's role is one of `allowedRoles`.
 * Unauthenticated users go to /login; authenticated-but-unauthorized users
 * go to /unauthorized (distinct from a bounce to login, so a logged-in
 * customer hitting /admin gets a clear "not allowed" rather than a
 * confusing re-login prompt).
 */
export async function requireRole(
  allowedRoles: UserRole[],
): Promise<AuthenticatedProfile> {
  const profile = await requireUser()
  if (!hasAnyRole(profile.role, allowedRoles)) {
    redirect('/unauthorized')
  }
  return profile
}

/** Same as requireRole, but expressed as "at least MANAGER" style checks. */
export async function requireMinimumRole(
  minimumRole: UserRole,
): Promise<AuthenticatedProfile> {
  const profile = await requireUser()
  if (!hasMinimumRole(profile.role, minimumRole)) {
    redirect('/unauthorized')
  }
  return profile
}

/**
 * Non-redirecting variant for places that want to branch rather than bounce
 * (e.g. a Server Component that renders a "Sign in to review" CTA instead
 * of a full page redirect).
 */
export async function getOptionalUser(): Promise<AuthenticatedProfile | null> {
  return getAuthenticatedProfile()
}
