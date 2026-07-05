import { z } from 'zod'

// ============================================================================
// Menu Item Validation Schemas (Admin — Phase 7 Unit 2)
// ----------------------------------------------------------------------------
// Same split as every other domain in this project: shared shape for React
// Hook Form (client, instant feedback) and Server Actions (server, the only
// validation actually trusted). Mirrors lib/validations/reservation.schema.ts
// and lib/validations/contact.schema.ts.
// ============================================================================

const MAX_PRICE = 100_000 // sanity ceiling — well above any real menu price, guards against fat-fingered input

export const menuItemSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, 'Slug must be at least 2 characters')
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers, and hyphens only')

export const createMenuItemSchema = z.object({
  categoryId: z.string().uuid('Select a category'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(150),
  slug: menuItemSlugSchema,
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(1000),
  price: z.coerce
    .number()
    .positive('Price must be greater than 0')
    .max(MAX_PRICE, `Price must be under ${MAX_PRICE}`),
  isVeg: z.boolean().default(true),
  spiceLevel: z.coerce.number().int().min(0).max(3).default(0),
  isPopular: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  // Comma-separated in the form, split into a string array by the action —
  // matches the schema's MenuItem.tags: String[] column.
  tags: z.string().trim().max(300).optional().or(z.literal('')),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
})
export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>

export const updateMenuItemSchema = createMenuItemSchema.extend({
  id: z.string().uuid(),
  // True when the admin explicitly cleared the existing image without
  // uploading a replacement.
  removeImage: z.boolean().default(false),
})
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>

export const menuItemIdSchema = z.object({ id: z.string().uuid() })

export const listMenuItemsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  categoryId: z.string().uuid().optional(),
  availability: z.enum(['available', 'unavailable']).optional(),
  // "active" = the normal working set (deletedAt is null); "deleted" = the
  // soft-delete bin, so staff can find and Restore an item.
  status: z.enum(['active', 'deleted']).default('active'),
  search: z.string().trim().max(200).optional(), // matches name/slug/description
  sortBy: z.enum(['name', 'price', 'createdAt', 'sortOrder']).default('sortOrder'),
  sortDir: z.enum(['asc', 'desc']).default('asc'),
})
export type ListMenuItemsQuery = z.infer<typeof listMenuItemsQuerySchema>
