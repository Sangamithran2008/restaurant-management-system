'use server'

import { revalidatePath } from 'next/cache'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth/guards'
import { NEWSLETTER_MANAGE_ROLES } from '@/lib/auth/rbac'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import {
  subscribeNewsletterSchema,
  listNewsletterSubscribersQuerySchema,
  type ListNewsletterSubscribersQuery,
} from '@/lib/validations/newsletter.schema'

// ============================================================================
// Newsletter Server Actions (Phase 7 Unit 5)
// ----------------------------------------------------------------------------
// Same conventions as contact.actions.ts (public submission) and
// review.actions.ts (public submission + admin management): every action
// re-validates with Zod server-side and returns a plain serializable result
// rather than throwing for expected failure cases. Authorization uses
// lib/auth/guards.ts's requireRole — never a client-sent role.
//
// Security pipeline for the public subscribe action, matching the project's
// established spec: Validation -> Honeypot -> Rate Limit -> Duplicate Check
// -> Prisma -> revalidatePath. No audit log on the public path (no human
// actor — same reasoning as submitReviewAction), audit log applies to admin
// mutations only (deletion), same as every other admin action in this
// project.
// ============================================================================

export type ActionResult<T = undefined> =
  | ({ success: true } & (T extends undefined ? { data?: T } : { data: T }))
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

// ----------------------------------------------------------------------------
// Subscribe — public
// ----------------------------------------------------------------------------
export async function subscribeNewsletterAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const ip = await getClientIp()
  // Same spirit as contact/review submission limits — generous enough for
  // a genuine visitor re-submitting after a typo, hostile to scripted
  // list-bombing.
  if (!checkRateLimit(`newsletter:subscribe:${ip}`, 5, 10 * 60 * 1000)) {
    return { success: false, error: 'Too many attempts. Please try again in a few minutes.' }
  }

  const raw = {
    email: formData.get('email'),
    website: formData.get('website'),
  }

  const parsed = subscribeNewsletterSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  // Honeypot tripped — pretend success, write nothing.
  if (parsed.data.website) {
    return { success: true }
  }

  const { email } = parsed.data

  try {
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
      select: { id: true, isActive: true },
    })

    if (existing) {
      // Duplicate email prevention: an already-active subscriber is a
      // no-op success (they're already on the list — no need to alarm
      // them with an error). A previously-unsubscribed email re-subscribing
      // is reactivated rather than inserted again, since email has a
      // unique constraint.
      if (!existing.isActive) {
        await prisma.newsletterSubscriber.update({
          where: { id: existing.id },
          data: { isActive: true, unsubscribedAt: null },
        })
        revalidatePath('/admin/newsletter')
      }
      return { success: true }
    }

    await prisma.newsletterSubscriber.create({ data: { email } })

    revalidatePath('/admin/newsletter')
    return { success: true }
  } catch (error) {
    // P2002 = unique constraint violation (a race with a concurrent
    // subscribe of the same email). Treat identically to the "already
    // subscribed" case above — from the sender's point of view they are
    // on the list either way.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return { success: true }
    }
    console.error('subscribeNewsletterAction failed:', error)
    return { success: false, error: 'Something went wrong. Please try again.' }
  }
}

// ----------------------------------------------------------------------------
// List Subscribers — Admin (paginated, searchable, sortable)
// ----------------------------------------------------------------------------
export async function listNewsletterSubscribersAdminAction(
  query: Partial<ListNewsletterSubscribersQuery>,
) {
  await requireRole(NEWSLETTER_MANAGE_ROLES)

  const parsed = listNewsletterSubscribersQuerySchema.safeParse(query)
  if (!parsed.success) {
    return { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 }
  }
  const { page, pageSize, status, search, sortBy, sortDir } = parsed.data

  const where: Prisma.NewsletterSubscriberWhereInput = {
    ...(status === 'active' && { isActive: true }),
    ...(status === 'inactive' && { isActive: false }),
    ...(search && { email: { contains: search, mode: 'insensitive' } }),
  }

  const [items, total] = await prisma.$transaction([
    prisma.newsletterSubscriber.findMany({
      where,
      orderBy: { [sortBy]: sortDir } as Prisma.NewsletterSubscriberOrderByWithRelationInput,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.newsletterSubscriber.count({ where }),
  ])

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

// ----------------------------------------------------------------------------
// Delete Subscriber — Admin. Hard delete: NewsletterSubscriber has no
// deletedAt column (unlike Offer/MenuItem/ContactMessage), so there is no
// soft-delete bin to restore from for this domain. This matches the
// existing schema exactly rather than introducing a new column/migration
// for a single admin action — see the Known Limitations section of
// PHASE_7_UNIT_5_DELIVERABLE_REPORT.md for the tradeoff.
// ----------------------------------------------------------------------------
export async function deleteNewsletterSubscriberAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(NEWSLETTER_MANAGE_ROLES)

  const existing = await prisma.newsletterSubscriber.findUnique({
    where: { id },
    select: { id: true, email: true },
  })
  if (!existing) {
    return { success: false, error: 'Subscriber not found.' }
  }

  await prisma.$transaction([
    prisma.newsletterSubscriber.delete({ where: { id } }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: 'NEWSLETTER_SUBSCRIBER_DELETED',
        entityType: 'NewsletterSubscriber',
        entityId: id,
        metadata: { email: existing.email },
      },
    }),
  ])

  revalidatePath('/admin/newsletter')
  return { success: true }
}

// ----------------------------------------------------------------------------
// Export Subscribers — Admin. Returns a CSV string (not a file stream —
// this project has no Route Handlers for file downloads other than the
// Supabase auth callback, so the client component turns this string into a
// Blob and triggers the download, keeping the "no new infrastructure"
// constraint intact). Respects the same filters as the list view so an
// admin can export just the segment they're looking at.
// ----------------------------------------------------------------------------
export async function exportNewsletterSubscribersCsvAction(
  query: Partial<ListNewsletterSubscribersQuery>,
): Promise<ActionResult<{ csv: string }>> {
  const profile = await requireRole(NEWSLETTER_MANAGE_ROLES)

  const parsed = listNewsletterSubscribersQuerySchema.safeParse(query)
  const { status, search, sortBy, sortDir } = parsed.success
    ? parsed.data
    : { status: undefined, search: undefined, sortBy: 'subscribedAt' as const, sortDir: 'desc' as const }

  const where: Prisma.NewsletterSubscriberWhereInput = {
    ...(status === 'active' && { isActive: true }),
    ...(status === 'inactive' && { isActive: false }),
    ...(search && { email: { contains: search, mode: 'insensitive' } }),
  }

  const subscribers = await prisma.newsletterSubscriber.findMany({
    where,
    orderBy: { [sortBy]: sortDir } as Prisma.NewsletterSubscriberOrderByWithRelationInput,
  })

  function csvEscape(value: string): string {
    // RFC 4180: wrap in quotes and double up any embedded quotes whenever
    // the field contains a comma, quote, or newline.
    if (/[",\n]/.test(value)) {
      return `"${value.replace(/"/g, '""')}"`
    }
    return value
  }

  const header = ['Email', 'Status', 'Subscribed At', 'Unsubscribed At']
  const rows = subscribers.map((s) =>
    [
      s.email,
      s.isActive ? 'Active' : 'Inactive',
      s.subscribedAt.toISOString(),
      s.unsubscribedAt ? s.unsubscribedAt.toISOString() : '',
    ]
      .map(csvEscape)
      .join(','),
  )
  const csv = [header.join(','), ...rows].join('\n')

  await prisma.auditLog.create({
    data: {
      actorId: profile.id,
      action: 'NEWSLETTER_SUBSCRIBERS_EXPORTED',
      entityType: 'NewsletterSubscriber',
      metadata: { count: subscribers.length },
    },
  })

  return { success: true, data: { csv } }
}
