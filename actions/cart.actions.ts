'use server'

import { prisma } from '@/lib/prisma'
import { getOptionalUser } from '@/lib/auth/guards'
import { syncCartSchema, type CartLineInput } from '@/lib/validations/cart.schema'

// ============================================================================
// Cart Server Actions (Phase 8 Unit 1 — Cart Persistence)
// ----------------------------------------------------------------------------
// Same ActionResult convention as every other domain (see offer.actions.ts /
// menu.actions.ts). Guest carts are NOT touched here at all — they live
// entirely in localStorage on the client (components/cart/cart-context.tsx).
// These actions only ever read/write the SIGNED-IN caller's own Cart/CartItem
// rows, resolved from the server session via getOptionalUser() — never a
// client-supplied userId — so one user can never read or overwrite another's
// cart.
//
// Auth check note: every other Server Action file in this project uses
// requireRole()/requireUser(), which redirect() on failure — correct for
// actions backing a full page navigation (a form submit, an admin mutation).
// These actions are different: they're called silently in the background
// from a client Effect (debounced sync, merge-on-login), not from a form
// submission a person is watching. Triggering a redirect() out from under a
// background fetch would be a broken/confusing navigation for no reason —
// per lib/auth/guards.ts's own doc comment, getOptionalUser() is the
// "branch, don't bounce" variant meant for exactly this. An expired session
// here just yields a graceful { success: false }, and cart-context.tsx
// already keeps local storage as the source of truth when a background sync
// fails, so nothing is lost (see its Error Handling section).
// ============================================================================

export type ActionResult<T = undefined> =
  | ({ success: true } & (T extends undefined ? { data?: T } : { data: T }))
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

export type ServerCartLine = {
  id: string // MenuItem id — matches CartLine.id in cart-context.tsx
  name: string
  price: number
  image: string
  quantity: number
  isAvailable: boolean
}

async function loadCartLines(userId: string): Promise<ServerCartLine[]> {
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: { menuItem: true },
        orderBy: { createdAt: 'asc' },
      },
    },
  })

  if (!cart) return []

  // A menu item can be soft-deleted (deletedAt set) after being added to a
  // cart — drop it from what's returned rather than surface a
  // no-longer-orderable item in the drawer. It stays in the DB row until
  // the next syncCartAction prunes it (see there), so nothing is lost if
  // the item is later restored.
  return cart.items
    .filter((item) => item.menuItem && !item.menuItem.deletedAt)
    .map((item) => ({
      id: item.menuItemId,
      name: item.menuItem.name,
      price: Number(item.menuItem.price),
      image: item.menuItem.imageUrl ?? '',
      quantity: item.quantity,
      isAvailable: item.menuItem.isAvailable,
    }))
}

/**
 * Fetch the signed-in caller's persisted cart. Used by cart-context.tsx
 * when there is nothing to merge (an empty local/guest cart) — equivalent
 * to calling mergeGuestCartAction([]) but skips an unnecessary transaction.
 */
export async function getCartAction(): Promise<ActionResult<ServerCartLine[]>> {
  const profile = await getOptionalUser()
  if (!profile) {
    return { success: false, error: 'Not signed in.' }
  }

  const lines = await loadCartLines(profile.id)
  return { success: true, data: lines }
}

/**
 * Replace the signed-in caller's cart with exactly the given lines, in one
 * transaction. Used as a debounced "save current state" from the client —
 * one write per pause in activity, not one round trip per quantity click,
 * per this unit's Performance requirements.
 */
export async function syncCartAction(
  lines: CartLineInput[],
): Promise<ActionResult<ServerCartLine[]>> {
  const profile = await getOptionalUser()
  if (!profile) {
    return { success: false, error: 'Not signed in.' }
  }

  const parsed = syncCartSchema.safeParse(lines)
  if (!parsed.success) {
    return { success: false, error: 'Invalid cart data.' }
  }

  // De-duplicate by menuItemId (last write wins) — the client never sends
  // duplicates by construction, but server-side validation never trusts
  // that assumption.
  const byMenuItem = new Map<string, number>()
  for (const line of parsed.data) {
    byMenuItem.set(line.menuItemId, line.quantity)
  }
  const menuItemIds = [...byMenuItem.keys()]

  // Only persist items that still exist and aren't soft-deleted — silently
  // drop anything else rather than failing the whole sync over one stale
  // localStorage entry (e.g. a menu item deleted since the last visit).
  const validItems = menuItemIds.length
    ? await prisma.menuItem.findMany({
        where: { id: { in: menuItemIds }, deletedAt: null },
        select: { id: true },
      })
    : []
  const validIds = new Set(validItems.map((item) => item.id))

  await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.upsert({
      where: { userId: profile.id },
      create: { userId: profile.id },
      update: {},
    })

    // Full replace, not per-item diffing: at cart-sized row counts this is
    // simpler and just as cheap as computing an add/update/remove diff, and
    // it guarantees the DB always exactly matches what the client last had
    // — no leftover rows from a removed item to reconcile separately.
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } })

    const toCreate = [...byMenuItem.entries()]
      .filter(([menuItemId]) => validIds.has(menuItemId))
      .map(([menuItemId, quantity]) => ({
        cartId: cart.id,
        menuItemId,
        quantity,
      }))

    if (toCreate.length) {
      await tx.cartItem.createMany({ data: toCreate })
    }
  })

  const result = await loadCartLines(profile.id)
  return { success: true, data: result }
}

/**
 * Merge a guest (localStorage) cart into the signed-in caller's DB cart —
 * called once, right after sign-in. Same menu item -> quantities are
 * summed; different items are preserved side by side, per this unit's
 * Cart Merging requirements. Returns the merged result so the client can
 * replace its in-memory state and local storage in one shot.
 */
export async function mergeGuestCartAction(
  guestLines: CartLineInput[],
): Promise<ActionResult<ServerCartLine[]>> {
  const profile = await getOptionalUser()
  if (!profile) {
    return { success: false, error: 'Not signed in.' }
  }

  const parsed = syncCartSchema.safeParse(guestLines)
  const incoming = parsed.success ? parsed.data : []

  if (incoming.length === 0) {
    const lines = await loadCartLines(profile.id)
    return { success: true, data: lines }
  }

  await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.upsert({
      where: { userId: profile.id },
      create: { userId: profile.id },
      update: {},
    })

    const existingItems = await tx.cartItem.findMany({
      where: { cartId: cart.id, menuItemId: { in: incoming.map((l) => l.menuItemId) } },
    })
    const existingByMenuItem = new Map(existingItems.map((item) => [item.menuItemId, item]))

    for (const line of incoming) {
      const existing = existingByMenuItem.get(line.menuItemId)
      if (existing) {
        await tx.cartItem.update({
          where: { id: existing.id },
          data: { quantity: existing.quantity + line.quantity },
        })
      } else {
        // A stale menuItemId from an old guest cart (item since hard-
        // deleted) fails the FK — skip it rather than aborting the whole
        // merge over one bad line.
        await tx.cartItem
          .create({
            data: { cartId: cart.id, menuItemId: line.menuItemId, quantity: line.quantity },
          })
          .catch(() => undefined)
      }
    }
  })

  const merged = await loadCartLines(profile.id)
  return { success: true, data: merged }
}
