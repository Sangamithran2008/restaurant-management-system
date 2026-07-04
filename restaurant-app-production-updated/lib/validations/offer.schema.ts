import { z } from 'zod'

// ============================================================================
// Offer Validation Schemas (Admin — Phase 7 Unit 3)
// ----------------------------------------------------------------------------
// Same split as every other domain in this project: shared shape for React
// Hook Form (client, instant feedback) and Server Actions (server, the only
// validation actually trusted). Mirrors lib/validations/menu.schema.ts.
// ============================================================================

const MAX_DISCOUNT_VALUE = 100_000 // sanity ceiling for FIXED discounts, same spirit as menu's MAX_PRICE
const MAX_USAGE_LIMIT = 1_000_000

export const offerCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(3, 'Code must be at least 3 characters')
  .max(40)
  .regex(/^[A-Z0-9_-]+$/, 'Use uppercase letters, numbers, hyphens, and underscores only')

const offerBaseSchema = z.object({
  title: z.string().trim().min(2, 'Title must be at least 2 characters').max(150),
  // Small badge text shown on the public offer card, e.g. "Limited",
  // "Signature Experience" — optional, matches Offer.tag being nullable.
  tag: z.string().trim().max(60).optional().or(z.literal('')),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1000),
  code: offerCodeSchema,
  // Fine print shown on the offer card — optional, matches Offer.detail.
  detail: z.string().trim().max(500).optional().or(z.literal('')),
  imageUrl: z.string().trim().url('Enter a valid image URL').max(2000).optional().or(z.literal('')),
  discountType: z.enum(['PERCENTAGE', 'FIXED']),
  discountValue: z.coerce.number().positive('Discount must be greater than 0'),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  // Datetime-local input values ("2026-07-04T18:30") or empty string.
  validFrom: z.string().trim().optional().or(z.literal('')),
  validTo: z.string().trim().optional().or(z.literal('')),
  usageLimit: z.coerce.number().int().positive().max(MAX_USAGE_LIMIT).optional(),
})

/**
 * Cross-field checks that apply to both create and update: a PERCENTAGE
 * discount can't exceed 100, and if both dates are set, validTo can't be
 * before validFrom. Shared as a plain function (rather than a generic
 * schema-wrapping helper) so it can be passed straight to each schema's
 * own .superRefine() call — field-level errors still attach to the right
 * input for React Hook Form / the server action's fieldErrors response.
 */
function checkOfferRefinements(
  data: z.infer<typeof offerBaseSchema>,
  ctx: z.RefinementCtx,
) {
  if (data.discountType === 'PERCENTAGE' && data.discountValue > 100) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['discountValue'],
      message: 'A percentage discount cannot exceed 100.',
    })
  }
  if (data.discountType === 'FIXED' && data.discountValue > MAX_DISCOUNT_VALUE) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['discountValue'],
      message: `A fixed discount must be under ${MAX_DISCOUNT_VALUE}.`,
    })
  }
  if (data.validFrom && data.validTo) {
    const from = new Date(data.validFrom)
    const to = new Date(data.validTo)
    if (!Number.isNaN(from.getTime()) && !Number.isNaN(to.getTime()) && to < from) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['validTo'],
        message: 'End date must be on or after the start date.',
      })
    }
  }
}

export const createOfferSchema = offerBaseSchema.superRefine(checkOfferRefinements)
export type CreateOfferInput = z.infer<typeof createOfferSchema>

export const updateOfferSchema = offerBaseSchema
  .extend({ id: z.string().uuid() })
  .superRefine(checkOfferRefinements)
export type UpdateOfferInput = z.infer<typeof updateOfferSchema>

export const offerIdSchema = z.object({ id: z.string().uuid() })

export const listOffersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  discountType: z.enum(['PERCENTAGE', 'FIXED']).optional(),
  // Offer.isActive is a business flag (independent of soft-delete) —
  // named "activeState" here rather than reusing "status" below, since
  // "status" is reserved for the active/deleted (soft-delete) filter,
  // matching the availability/status split in listMenuItemsQuerySchema.
  activeState: z.enum(['active', 'inactive']).optional(),
  featured: z.enum(['featured', 'unfeatured']).optional(),
  // "active" = the normal working set (deletedAt is null); "deleted" = the
  // soft-delete bin, so staff can find and Restore an offer.
  status: z.enum(['active', 'deleted']).default('active'),
  search: z.string().trim().max(200).optional(), // matches title/code/description
  sortBy: z.enum(['title', 'discountValue', 'createdAt', 'validFrom']).default('createdAt'),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
})
export type ListOffersQuery = z.infer<typeof listOffersQuerySchema>
