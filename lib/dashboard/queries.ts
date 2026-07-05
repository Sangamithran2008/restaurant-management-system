import 'server-only'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

// ============================================================================
// Dashboard Queries
// ----------------------------------------------------------------------------
// Read-only data access for the Admin Dashboard Home (Phase 7 Unit 7).
// Mirrors the domain-folder convention established in lib/menu/,
// lib/offers/, lib/reviews/, lib/reservation/, lib/contact/: query logic
// lives here, not inline in app/(admin)/admin/dashboard/page.tsx, so the
// page stays a thin composition of already-tested query helpers.
//
// Every function here is deliberately small and single-purpose (one stat,
// one "recent N" list) rather than one giant getDashboardData() blob, so
// the page can Promise.all only the subset a given role is allowed to see
// — see the role-gating comment in app/(admin)/admin/dashboard/page.tsx.
// This avoids querying (and therefore ever holding in memory) data a
// plain STAFF request has no authorization to view, rather than fetching
// everything and hiding it in the UI.
//
// Visibility convention: every count/list here defaults to `deletedAt:
// null` (soft-deleted rows excluded), matching the default view of every
// existing admin list page (see listOffersAdminAction,
// listMenuItemsAdminAction, listContactMessagesAction, etc. — all default
// to `status !== 'deleted'` unless a filter says otherwise). This is an
// internal admin summary, not a public-visibility filter, so — unlike
// lib/offers/queries.ts / lib/reviews/queries.ts — isActive/isApproved
// are only applied where the stat's definition specifically calls for it
// (e.g. "Active Offers", "Approved Reviews"), not across the board.
// ============================================================================

export type ReservationStats = { total: number; pending: number }

/** Total (non-deleted) reservations and how many are still Pending. */
export async function getReservationStats(): Promise<ReservationStats> {
  const [total, pending] = await prisma.$transaction([
    prisma.reservation.count({ where: { deletedAt: null } }),
    prisma.reservation.count({ where: { deletedAt: null, status: 'PENDING' } }),
  ])
  return { total, pending }
}

export type ContactStats = { total: number; unread: number }

/** Total (non-deleted) contact messages and how many are still New. */
export async function getContactStats(): Promise<ContactStats> {
  const [total, unread] = await prisma.$transaction([
    prisma.contactMessage.count({ where: { deletedAt: null } }),
    prisma.contactMessage.count({ where: { deletedAt: null, status: 'NEW' } }),
  ])
  return { total, unread }
}

export type OfferStats = { active: number }

/** Currently active (non-deleted) offers — not the same as "public/visible" (see lib/offers/queries.ts), just the admin count. */
export async function getOfferStats(): Promise<OfferStats> {
  const active = await prisma.offer.count({ where: { deletedAt: null, isActive: true } })
  return { active }
}

export type ReviewStats = { approved: number }

/** Approved, non-deleted reviews. */
export async function getReviewStats(): Promise<ReviewStats> {
  const approved = await prisma.review.count({ where: { deletedAt: null, isApproved: true } })
  return { approved }
}

export type NewsletterStats = { subscribers: number }

/** Active newsletter subscribers. NewsletterSubscriber has no deletedAt column (see CURRENT_PROJECT_STATE.md §15) — isActive is the only visibility flag. */
export async function getNewsletterStats(): Promise<NewsletterStats> {
  const subscribers = await prisma.newsletterSubscriber.count({ where: { isActive: true } })
  return { subscribers }
}

export type MenuStats = { categories: number; items: number }

/** Active menu categories and total (non-deleted) menu items. */
export async function getMenuStats(): Promise<MenuStats> {
  const [categories, items] = await prisma.$transaction([
    prisma.menuCategory.count({ where: { deletedAt: null, isActive: true } }),
    prisma.menuItem.count({ where: { deletedAt: null } }),
  ])
  return { categories, items }
}

export type RecentReservation = {
  id: string
  name: string
  date: Date
  time: string
  guests: number
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'
}

/** Most recently created (non-deleted) reservations, for the dashboard's Recent Reservations section. */
export async function getRecentReservations(limit = 5): Promise<RecentReservation[]> {
  return prisma.reservation.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true, name: true, date: true, time: true, guests: true, status: true },
  })
}

export type RecentContact = {
  id: string
  name: string
  subject: string
  status: 'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED'
  createdAt: Date
}

/** Most recently submitted (non-deleted) contact messages. */
export async function getRecentContacts(limit = 5): Promise<RecentContact[]> {
  return prisma.contactMessage.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true, name: true, subject: true, status: true, createdAt: true },
  })
}

type RawRecentOffer = {
  id: string
  title: string
  code: string
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: Prisma.Decimal
  isActive: boolean
}

export type RecentOffer = Omit<RawRecentOffer, 'discountValue'> & { discountValue: number }

/**
 * Most recently created (non-deleted) offers. Converts the Prisma
 * `Decimal` discountValue to a plain `number` at this query-layer
 * boundary — same conversion `lib/offers/queries.ts`'s `toPublicOffer`
 * does, per the Decimal-handling convention in CURRENT_PROJECT_STATE.md §16.
 */
export async function getRecentOffers(limit = 5): Promise<RecentOffer[]> {
  const rows = await prisma.offer.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true, title: true, code: true, discountType: true, discountValue: true, isActive: true },
  })
  return rows.map((row) => ({ ...row, discountValue: row.discountValue.toNumber() }))
}

export type RecentReview = {
  id: string
  name: string
  rating: number
  isApproved: boolean
  createdAt: Date
}

/** Most recently approved, non-deleted reviews, for the dashboard's Recent Reviews section. */
export async function getRecentReviews(limit = 5): Promise<RecentReview[]> {
  return prisma.review.findMany({
    where: { deletedAt: null, isApproved: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: { id: true, name: true, rating: true, isApproved: true, createdAt: true },
  })
}
