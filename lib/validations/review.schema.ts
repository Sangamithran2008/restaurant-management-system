import { z } from 'zod'

// ============================================================================
// Review Validation Schemas (Phase 7 Unit 4)
// ----------------------------------------------------------------------------
// Same split as every other domain in this project: shared shape for React
// Hook Form (client, instant feedback) and Server Actions (server, the only
// validation actually trusted). Mirrors lib/validations/contact.schema.ts,
// which is the closest existing analog — a public, unauthenticated
// submission form with a honeypot field, backed by staff moderation.
// ============================================================================

// ----------------------------------------------------------------------------
// Public submission — matches the Review model's guest-friendly columns
// (userId is attached server-side from the session if one exists; name/
// email are always taken from the form since guest reviews are allowed).
// ----------------------------------------------------------------------------
export const submitReviewSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').optional().or(z.literal('')),
  rating: z.coerce.number().int().min(1, 'Please select a star rating').max(5),
  occasion: z.string().trim().max(80).optional().or(z.literal('')),
  comment: z.string().trim().min(10, 'Review must be at least 10 characters').max(2000),
  // Honeypot — same pattern as the signup, reservation, and contact forms.
  website: z.string().max(0).optional().or(z.literal('')),
})
export type SubmitReviewInput = z.infer<typeof submitReviewSchema>

// ----------------------------------------------------------------------------
// Admin list/filter query — mirrors listOffersQuerySchema /
// listContactMessagesQuerySchema.
//
// The Review model (see prisma/schema.prisma) only carries `isApproved` and
// `deletedAt` — there is no separate "rejected" column. This project's
// established convention (Offer.deletedAt, MenuItem.deletedAt) already
// treats soft-delete as a distinct, recoverable bin rather than a
// destructive action, so "Rejected" is modeled the same way here: a
// rejected review is a soft-deleted one. That keeps this unit schema-
// change-free (no migration) while still giving moderators a real
// Pending / Approved / Rejected split with restore. See
// PHASE_7_UNIT_4_DELIVERABLE_REPORT.md for the full rationale.
// ----------------------------------------------------------------------------
export const listReviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  // "pending" = isApproved false, deletedAt null
  // "approved" = isApproved true, deletedAt null
  // "rejected" = deletedAt not null (soft-delete bin)
  status: z.enum(['pending', 'approved', 'rejected']).default('pending'),
  featured: z.enum(['featured', 'unfeatured']).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  search: z.string().trim().max(200).optional(), // matches name/email/comment/occasion
  sortBy: z.enum(['createdAt', 'rating']).default('createdAt'),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
})
export type ListReviewsQuery = z.infer<typeof listReviewsQuerySchema>

export const reviewIdSchema = z.object({ id: z.string().uuid() })
