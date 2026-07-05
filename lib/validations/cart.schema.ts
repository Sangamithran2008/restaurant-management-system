import { z } from 'zod'

// ============================================================================
// Cart Validation Schemas (Phase 8 Unit 1 — Cart Persistence)
// ----------------------------------------------------------------------------
// Same split as every other domain in this project: one shape shared
// between the client (components/cart/cart-context.tsx, calling Server
// Actions directly rather than a form) and the server (actions/cart.actions.ts,
// the only validation actually trusted). Mirrors lib/validations/offer.schema.ts.
// ============================================================================

// Sanity ceilings, same spirit as MAX_DISCOUNT_VALUE / MAX_USAGE_LIMIT in
// offer.schema.ts — generous enough for real usage, small enough to block
// a malformed/malicious payload from writing an unbounded number of rows.
export const MAX_CART_ITEM_QUANTITY = 50
export const MAX_CART_LINES = 100

export const cartLineInputSchema = z.object({
  menuItemId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(MAX_CART_ITEM_QUANTITY),
})

export const syncCartSchema = z.array(cartLineInputSchema).max(MAX_CART_LINES)

export type CartLineInput = z.infer<typeof cartLineInputSchema>
