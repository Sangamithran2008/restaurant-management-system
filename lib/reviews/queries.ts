import 'server-only'
import { prisma } from '@/lib/prisma'

// ============================================================================
// Review Queries
// ----------------------------------------------------------------------------
// Read-only, public-facing review data access. Mirrors the domain-folder
// convention established in lib/menu/, lib/reservation/, lib/contact/:
// query logic lives here, not inline in Server Components, so
// app/reviews/page.tsx and components/home/testimonials.tsx share one
// source of truth for "what counts as a publicly visible review."
//
// A review is publicly visible only once staff have approved it
// (isApproved: true) and it hasn't been soft-deleted/rejected
// (deletedAt: null) — see lib/validations/review.schema.ts for the
// Pending/Approved/Rejected modeling note.
// ============================================================================

export type PublicReview = {
  id: string
  name: string
  avatarUrl: string | null
  rating: number
  occasion: string | null
  comment: string
  createdAt: Date
}

const publicReviewSelect = {
  id: true,
  name: true,
  avatarUrl: true,
  rating: true,
  occasion: true,
  comment: true,
  createdAt: true,
} as const

/** Every approved, non-deleted review, newest first — backs /reviews. */
export async function getApprovedReviews(): Promise<PublicReview[]> {
  return prisma.review.findMany({
    where: { isApproved: true, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    select: publicReviewSelect,
  })
}

/** Approved + featured reviews, for the homepage testimonials section. */
export async function getFeaturedReviews(limit = 3): Promise<PublicReview[]> {
  const featured = await prisma.review.findMany({
    where: { isApproved: true, isFeatured: true, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: limit,
    select: publicReviewSelect,
  })

  // Fall back to the most recent approved reviews if staff haven't
  // marked anything as Featured yet, so the homepage section never
  // renders empty during the moderation queue's early days.
  if (featured.length >= limit) return featured

  const fallback = await prisma.review.findMany({
    where: {
      isApproved: true,
      deletedAt: null,
      id: { notIn: featured.map((r) => r.id) },
    },
    orderBy: { createdAt: 'desc' },
    take: limit - featured.length,
    select: publicReviewSelect,
  })

  return [...featured, ...fallback]
}

export type ReviewRatingSummary = {
  total: number
  average: number
  distribution: { star: number; count: number; percent: number }[]
}

/** Average rating + star distribution across all approved reviews, for RatingSummary. */
export async function getReviewRatingSummary(): Promise<ReviewRatingSummary> {
  const approved = await prisma.review.findMany({
    where: { isApproved: true, deletedAt: null },
    select: { rating: true },
  })

  const total = approved.length
  const average = total ? approved.reduce((sum, r) => sum + r.rating, 0) / total : 0

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = approved.filter((r) => r.rating === star).length
    return { star, count, percent: total ? (count / total) * 100 : 0 }
  })

  return { total, average, distribution }
}
