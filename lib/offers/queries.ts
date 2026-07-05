import 'server-only'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

// ============================================================================
// Offer Queries
// ----------------------------------------------------------------------------
// Read-only, public-facing offer data access. Mirrors the domain-folder
// convention established in lib/menu/, lib/reservation/, lib/contact/,
// lib/reviews/: query logic lives here, not inline in Server Components, so
// app/offers/page.tsx and components/home/offers-preview.tsx share one
// source of truth for "what counts as a publicly visible offer."
//
// A note on scope: this module intentionally does NOT export a
// getOfferBySlug() / single-offer-detail query. The Offer model
// (prisma/schema.prisma) has no slug column — its only unique
// human-facing identifier is `code`, which is a redemption code, not a
// URL-safe slug, and reusing it as one would put a promo code in a public
// URL. See the accompanying deliverable report for why the detail-page
// portion of this unit was intentionally not built rather than worked
// around.
//
// Visibility rules enforced here (never client-side):
//   - isActive: true
//   - deletedAt: null (soft-delete convention, matches MenuItem/Review)
//   - validFrom is null OR in the past
//   - validTo is null OR in the future (expired offers are hidden, not
//     just visually disabled)
// ============================================================================

const offerListSelect = {
  id: true,
  title: true,
  tag: true,
  description: true,
  code: true,
  detail: true,
  imageUrl: true,
  discountType: true,
  discountValue: true,
  isFeatured: true,
  validFrom: true,
  validTo: true,
} satisfies Prisma.OfferSelect

type RawOffer = Prisma.OfferGetPayload<{ select: typeof offerListSelect }>

// Prisma's Decimal type is a class instance, not a plain serializable
// value, so it cannot cross the Server Component -> Client Component
// boundary as a prop. Converted to a plain `number` here, same
// serialization necessity documented in lib/menu/queries.ts for
// MenuItem.price.
export type PublicOffer = Omit<RawOffer, 'discountValue'> & { discountValue: number }

function toPublicOffer(offer: RawOffer): PublicOffer {
  return { ...offer, discountValue: offer.discountValue.toNumber() }
}

/** isActive + not soft-deleted + currently within its valid window (if one is set). */
function visibleOfferWhere(now: Date): Prisma.OfferWhereInput {
  return {
    isActive: true,
    deletedAt: null,
    AND: [
      { OR: [{ validFrom: null }, { validFrom: { lte: now } }] },
      { OR: [{ validTo: null }, { validTo: { gte: now } }] },
    ],
  }
}

/**
 * Every publicly visible offer, featured first then newest — backs
 * /offers. Expired, inactive, and soft-deleted offers are excluded at
 * the query layer, not just hidden in the UI.
 */
export async function getOffers(): Promise<PublicOffer[]> {
  const now = new Date()
  const offers = await prisma.offer.findMany({
    where: visibleOfferWhere(now),
    orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    select: offerListSelect,
  })
  return offers.map(toPublicOffer)
}

/**
 * Visible + featured offers, for the homepage offers section. Falls back
 * to the most recent non-featured visible offers if staff haven't
 * flagged enough as Featured yet, same fallback shape as
 * getFeaturedReviews() in lib/reviews/queries.ts, so the homepage
 * section never renders empty during the admin's early days managing
 * offers.
 */
export async function getFeaturedOffers(limit = 2): Promise<PublicOffer[]> {
  const now = new Date()
  const where = visibleOfferWhere(now)

  const featured = await prisma.offer.findMany({
    where: { ...where, isFeatured: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: offerListSelect,
  })

  if (featured.length >= limit) return featured.map(toPublicOffer)

  const fallback = await prisma.offer.findMany({
    where: { ...where, id: { notIn: featured.map((o) => o.id) } },
    orderBy: { createdAt: 'desc' },
    take: limit - featured.length,
    select: offerListSelect,
  })

  return [...featured, ...fallback].map(toPublicOffer)
}
