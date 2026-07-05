import type { UserRole } from '@prisma/client'

// ============================================================================
// Role-Based Authorization
// ----------------------------------------------------------------------------
// Mirrors the ordering already encoded in supabase/sql/002_rls_policies.sql
// (`is_staff()`, `is_admin()`). Keep these two definitions of "who counts as
// staff/admin" in sync if the role set ever changes — the DB functions are
// the real security boundary (enforced even if Prisma is bypassed); this
// file is what lets Server Components/Actions short-circuit with the same
// answer without a round trip, and what renders the UI correctly.
// ============================================================================

// Higher number = more privilege. Used for "at least this role" checks.
export const ROLE_RANK: Record<UserRole, number> = {
  CUSTOMER: 0,
  STAFF: 1,
  MANAGER: 2,
  ADMIN: 3,
  SUPER_ADMIN: 4,
}

export const STAFF_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF']
export const ADMIN_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN']

// Phase 5: reservation deletion is granted to Admin, Manager, and Super
// Admin — narrower than STAFF_ROLES (excludes plain Staff) but broader
// than ADMIN_ROLES (includes Manager). Lives here rather than duplicated
// in actions/reservation.actions.ts and every admin page that computes a
// "can this user delete" flag for the UI.
export const RESERVATION_DELETE_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'MANAGER']

// Phase 6: contact message management (view/status/delete) is granted to
// the same trio — Super Admin, Admin, Manager — explicitly not plain
// Staff, per the spec. Same shape as RESERVATION_DELETE_ROLES but kept as
// its own named constant so each phase's authorization intent stays
// self-documenting at the call site rather than reusing a
// reservation-flavored name for an unrelated domain.
export const CONTACT_MANAGE_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'MANAGER']

// Phase 7 Unit 2: menu management (create/edit/delete/restore/availability)
// is granted to the same trio as reservations and contact messages — Super
// Admin, Admin, Manager — explicitly not plain Staff, since menu changes
// affect pricing and public-facing content. Kept as its own named constant
// for the same self-documenting reason as the two constants above.
export const MENU_MANAGE_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'MANAGER']

// Phase 7 Unit 3: offer/coupon management (create/edit/delete/restore/
// active/featured toggles) is granted to the same trio as menu, contact,
// and reservations — Super Admin, Admin, Manager — explicitly not plain
// Staff, since offers affect pricing/discounts and public-facing
// marketing content. Kept as its own named constant for the same
// self-documenting reason as MENU_MANAGE_ROLES.
export const OFFER_MANAGE_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'MANAGER']

// Phase 7 Unit 4: review moderation (approve/reject/restore/feature) is
// granted to the same trio as menu, offers, contact, and reservations —
// Super Admin, Admin, Manager — explicitly not plain Staff, since approved
// reviews become public-facing content. Kept as its own named constant for
// the same self-documenting reason as OFFER_MANAGE_ROLES.
export const REVIEW_MODERATE_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'MANAGER']

// Phase 7 Unit 5: newsletter subscriber management (list/search/export/
// delete) is granted to the same trio as menu, offers, reviews, contact,
// and reservations — Super Admin, Admin, Manager — explicitly not plain
// Staff, since the subscriber list is exportable PII (email addresses).
// Kept as its own named constant for the same self-documenting reason as
// REVIEW_MODERATE_ROLES.
export const NEWSLETTER_MANAGE_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'MANAGER']

export function isStaff(role: UserRole): boolean {
  return STAFF_ROLES.includes(role)
}

export function isAdmin(role: UserRole): boolean {
  return ADMIN_ROLES.includes(role)
}

/** True if `role` meets or exceeds `minimumRole` in privilege. */
export function hasMinimumRole(role: UserRole, minimumRole: UserRole): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[minimumRole]
}

/** True if `role` is exactly one of the given allowed roles. */
export function hasAnyRole(role: UserRole, allowed: UserRole[]): boolean {
  return allowed.includes(role)
}

/** Where to send a signed-in user immediately after login, by role. */
export function roleHomePath(role: UserRole): string {
  if (isAdmin(role)) return '/admin/dashboard'
  if (isStaff(role)) return '/admin/orders' // MANAGER/STAFF land on an operational view, not the full admin dashboard
  return '/account'
}
