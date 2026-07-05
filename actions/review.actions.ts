'use server'

import { revalidatePath } from 'next/cache'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth/guards'
import { getCurrentUser } from '@/lib/supabase/server'
import { REVIEW_MODERATE_ROLES } from '@/lib/auth/rbac'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import {
  submitReviewSchema,
  listReviewsQuerySchema,
  type ListReviewsQuery,
} from '@/lib/validations/review.schema'

// ============================================================================
// Review Server Actions (Phase 7 Unit 4)
// ----------------------------------------------------------------------------
// Same conventions as contact.actions.ts (public submission) and
// offer.actions.ts (admin moderation with soft-delete/restore/toggle row
// actions): every action re-validates with Zod server-side and returns a
// plain serializable result rather than throwing for expected failure
// cases. Authorization uses lib/auth/guards.ts's requireRole — never a
// client-sent role.
//
// Security pipeline for the public submission action, matching the spec
// exactly: Validation -> Honeypot -> Rate Limit -> (no RBAC guard, it's
// public) -> Prisma -> (no audit log, no human actor) -> revalidatePath.
// Admin moderation actions follow: Validation -> RBAC Guard -> Prisma ->
// Audit Log -> revalidatePath, same as every other admin mutation in this
// project.
// ============================================================================

export type ActionResult<T = undefined> =
  | ({ success: true } & (T extends undefined ? { data?: T } : { data: T }))
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

function revalidateReviewSurfaces() {
  // Admin queue always needs a fresh view; the public listing and homepage
  // testimonials only change once a review is approved/rejected/featured,
  // but revalidating all three unconditionally is simpler and cheap —
  // matches the "revalidate the affected admin + public routes" pattern
  // already used by menu/offer actions (which revalidate their one admin
  // path since those domains have no separate public listing route that
  // reads live DB data the same request cycle needs to reflect).
  revalidatePath('/admin/reviews')
  revalidatePath('/reviews')
  revalidatePath('/')
}

// ----------------------------------------------------------------------------
// Submit Review — public. Guests may review (userId stays null); a signed-in
// customer's review is linked to their account automatically.
// ----------------------------------------------------------------------------
export async function submitReviewAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const ip = await getClientIp()
  // Same spirit as reservation/contact submission limits — generous enough
  // for a genuine guest, hostile to scripted review-bombing.
  if (!checkRateLimit(`review:submit:${ip}`, 5, 10 * 60 * 1000)) {
    return { success: false, error: 'Too many reviews submitted. Please try again in a few minutes.' }
  }

  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    rating: formData.get('rating'),
    occasion: formData.get('occasion'),
    comment: formData.get('comment'),
    website: formData.get('website'),
  }

  const parsed = submitReviewSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  // Honeypot tripped — pretend success, write nothing. Same treatment as
  // submitContactMessageAction.
  if (parsed.data.website) {
    return { success: true }
  }

  const { name, rating, occasion, comment } = parsed.data
  const email = parsed.data.email || null

  // A signed-in guest gets their review linked to their account; an
  // anonymous submission stays a guest review (userId: null), matching
  // Review.userId being nullable by design.
  const authUser = await getCurrentUser()

  try {
    await prisma.review.create({
      data: {
        userId: authUser?.id ?? null,
        name,
        email,
        rating,
        occasion: occasion || null,
        comment,
        isApproved: false,
        isFeatured: false,
      },
      select: { id: true },
    })

    revalidatePath('/admin/reviews')
    return { success: true }
  } catch (error) {
    console.error('submitReviewAction failed:', error)
    return { success: false, error: 'Something went wrong submitting your review. Please try again.' }
  }
}

// ----------------------------------------------------------------------------
// List Reviews — Staff/Admin (paginated, filterable, sortable). Mirrors
// listOffersAdminAction / listContactMessagesAction.
//
// See lib/validations/review.schema.ts for why "rejected" maps to
// deletedAt rather than a dedicated column.
// ----------------------------------------------------------------------------
export async function listReviewsAdminAction(query: Partial<ListReviewsQuery>) {
  await requireRole(REVIEW_MODERATE_ROLES)

  const parsed = listReviewsQuerySchema.safeParse(query)
  if (!parsed.success) {
    return { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 }
  }
  const { page, pageSize, status, featured, rating, search, sortBy, sortDir } = parsed.data

  const where: Prisma.ReviewWhereInput = {
    ...(status === 'rejected' ? { deletedAt: { not: null } } : { deletedAt: null }),
    ...(status === 'pending' && { isApproved: false }),
    ...(status === 'approved' && { isApproved: true }),
    ...(featured === 'featured' && { isFeatured: true }),
    ...(featured === 'unfeatured' && { isFeatured: false }),
    ...(rating && { rating }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { comment: { contains: search, mode: 'insensitive' } },
        { occasion: { contains: search, mode: 'insensitive' } },
      ],
    }),
  }

  const [items, total] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      orderBy: { [sortBy]: sortDir } as Prisma.ReviewOrderByWithRelationInput,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.review.count({ where }),
  ])

  return { items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

// ----------------------------------------------------------------------------
// Get Review — Staff/Admin. Deliberately ignores deletedAt (unlike a public
// query would) so the admin detail view can open a rejected review too,
// same as getOfferAdminAction.
// ----------------------------------------------------------------------------
export async function getReviewAdminAction(id: string) {
  await requireRole(REVIEW_MODERATE_ROLES)
  return prisma.review.findUnique({ where: { id } })
}

// ----------------------------------------------------------------------------
// Approve Review — moves a Pending (or previously Rejected) review into the
// public Approved set. Clearing deletedAt here is what lets a moderator
// reverse an earlier rejection by approving directly, without a separate
// "restore then approve" round trip.
// ----------------------------------------------------------------------------
export async function approveReviewAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(REVIEW_MODERATE_ROLES)

  const existing = await prisma.review.findUnique({ where: { id }, select: { isApproved: true, deletedAt: true } })
  if (!existing) {
    return { success: false, error: 'Review not found.' }
  }
  if (existing.isApproved && !existing.deletedAt) {
    return { success: false, error: 'Review is already approved.' }
  }

  await prisma.$transaction([
    prisma.review.update({ where: { id }, data: { isApproved: true, deletedAt: null } }),
    prisma.auditLog.create({
      data: { actorId: profile.id, action: 'REVIEW_APPROVED', entityType: 'Review', entityId: id },
    }),
  ])

  revalidateReviewSurfaces()
  return { success: true }
}

// ----------------------------------------------------------------------------
// Reject Review — soft-deletes the review (see the schema-file note on why
// "rejected" is modeled as this project's existing deletedAt convention
// rather than a new column). isFeatured is cleared so a rejected review can
// never linger as "featured" in the DB even though it's hidden from every
// public query.
// ----------------------------------------------------------------------------
export async function rejectReviewAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(REVIEW_MODERATE_ROLES)

  const existing = await prisma.review.findUnique({ where: { id }, select: { deletedAt: true } })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Review not found or already rejected.' }
  }

  await prisma.$transaction([
    prisma.review.update({
      where: { id },
      data: { deletedAt: new Date(), isApproved: false, isFeatured: false },
    }),
    prisma.auditLog.create({
      data: { actorId: profile.id, action: 'REVIEW_REJECTED', entityType: 'Review', entityId: id },
    }),
  ])

  revalidateReviewSurfaces()
  return { success: true }
}

// ----------------------------------------------------------------------------
// Restore Review — reverses a rejection back to Pending (not straight back
// to Approved), so a restored review always goes through moderation again
// rather than silently reappearing on the public site.
// ----------------------------------------------------------------------------
export async function restoreReviewAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(REVIEW_MODERATE_ROLES)

  const existing = await prisma.review.findUnique({ where: { id }, select: { deletedAt: true } })
  if (!existing || !existing.deletedAt) {
    return { success: false, error: 'Review is not rejected.' }
  }

  await prisma.$transaction([
    prisma.review.update({ where: { id }, data: { deletedAt: null, isApproved: false } }),
    prisma.auditLog.create({
      data: { actorId: profile.id, action: 'REVIEW_RESTORED', entityType: 'Review', entityId: id },
    }),
  ])

  revalidateReviewSurfaces()
  return { success: true }
}

// ----------------------------------------------------------------------------
// Toggle Featured — quick action from the list row, no full form needed.
// Mirrors toggleOfferFeaturedAction.
// ----------------------------------------------------------------------------
export async function toggleReviewFeaturedAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(REVIEW_MODERATE_ROLES)

  const existing = await prisma.review.findUnique({
    where: { id },
    select: { isFeatured: true, isApproved: true, deletedAt: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Review not found.' }
  }
  if (!existing.isApproved) {
    return { success: false, error: 'Only approved reviews can be featured.' }
  }

  await prisma.$transaction([
    prisma.review.update({ where: { id }, data: { isFeatured: !existing.isFeatured } }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: existing.isFeatured ? 'REVIEW_UNFEATURED' : 'REVIEW_FEATURED',
        entityType: 'Review',
        entityId: id,
      },
    }),
  ])

  revalidateReviewSurfaces()
  return { success: true }
}
