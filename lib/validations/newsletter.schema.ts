import { z } from 'zod'

// ============================================================================
// Newsletter Validation Schemas (Phase 7 Unit 5)
// ----------------------------------------------------------------------------
// Same split as every other domain in this project: shared shape for React
// Hook Form (client, instant feedback) and Server Actions (server, the only
// validation actually trusted). Mirrors lib/validations/contact.schema.ts /
// review.schema.ts for the public-submission shape (email + honeypot).
// ============================================================================

export const subscribeNewsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(255),
  // Honeypot — same pattern as the contact and review forms. A real visitor
  // never sees or fills this field; a bot filling forms generically will.
  website: z.string().max(0).optional().or(z.literal('')),
})

export type SubscribeNewsletterInput = z.infer<typeof subscribeNewsletterSchema>

export const newsletterSubscriberIdSchema = z.object({ id: z.string().uuid() })

export const listNewsletterSubscribersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  // NewsletterSubscriber.isActive is the only lifecycle flag on this model
  // (there's no deletedAt column, so "active"/"inactive" is the full
  // status space — unlike Offer/MenuItem's activeState+soft-delete split).
  status: z.enum(['active', 'inactive']).optional(),
  search: z.string().trim().max(200).optional(), // matches email
  sortBy: z.enum(['email', 'subscribedAt']).default('subscribedAt'),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
})
export type ListNewsletterSubscribersQuery = z.infer<typeof listNewsletterSubscribersQuerySchema>
