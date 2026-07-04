import 'server-only'
import type { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'

// ============================================================================
// Menu Queries
// ----------------------------------------------------------------------------
// Read-only, public-facing menu data access. Mirrors the domain-folder
// convention established in lib/reservation/ and lib/contact/: query logic
// lives here, not inline in Server Components, so app/menu/page.tsx and
// app/menu/[slug]/page.tsx share one source of truth for "what counts as a
// visible menu item."
//
// Availability filtering happens here at the query layer, not just in the
// UI — this is what makes an unavailable item's detail URL genuinely 404
// rather than silently rendering stale data. It mirrors
// menu_items_public_read / menu_categories_public_read in
// supabase/sql/002_rls_policies.sql; RLS is defense-in-depth beneath this,
// per the project's stated auth model (Prisma + this query layer is the
// real boundary the app relies on, same as lib/auth/guards.ts is for
// authorization).
//
// Prisma's Decimal type is a class instance, not a plain serializable
// value, so it cannot be passed from a Server Component to a Client
// Component as a prop. Every query below converts `price` to a plain
// `number` before returning — this is a serialization necessity, not a
// precision change. All writes to MenuItem.price still go through
// Decimal(10,2) at the DB layer; nothing here touches persistence.
// ============================================================================

const menuItemListSelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  price: true,
  imageUrl: true,
  isVeg: true,
  spiceLevel: true,
  isPopular: true,
  tags: true,
  category: { select: { name: true, slug: true } },
} satisfies Prisma.MenuItemSelect

type RawMenuItem = Prisma.MenuItemGetPayload<{ select: typeof menuItemListSelect }>

export type MenuListItem = Omit<RawMenuItem, 'price'> & { price: number }

export type MenuCategoryOption = { name: string; slug: string }

function toMenuListItem(item: RawMenuItem): MenuListItem {
  return { ...item, price: item.price.toNumber() }
}

/**
 * Active categories, ordered for display — the same set the seed script
 * (prisma/seed.ts) populates from lib/restaurant-data.ts today, and that a
 * future admin category-management screen would manage directly.
 */
export async function getMenuCategories(): Promise<MenuCategoryOption[]> {
  return prisma.menuCategory.findMany({
    where: { isActive: true, deletedAt: null },
    orderBy: { sortOrder: 'asc' },
    select: { name: true, slug: true },
  })
}

/**
 * Every non-deleted category (active or not), for the admin Menu
 * Management category filter/select — deliberately broader than
 * getMenuCategories() above, since staff need to see and assign items to
 * an inactive category too, not just the public-facing active ones.
 */
export async function getMenuCategoriesForAdmin(): Promise<
  { id: string; name: string; slug: string; isActive: boolean }[]
> {
  return prisma.menuCategory.findMany({
    where: { deletedAt: null },
    orderBy: { sortOrder: 'asc' },
    select: { id: true, name: true, slug: true, isActive: true },
  })
}

/**
 * All publicly visible menu items, across all categories, for the Menu
 * Explorer's existing client-side search/filter (unchanged UX — this just
 * replaces the static array it used to filter over).
 */
export async function getMenuItems(): Promise<MenuListItem[]> {
  const items = await prisma.menuItem.findMany({
    where: {
      isAvailable: true,
      deletedAt: null,
      category: { isActive: true, deletedAt: null },
    },
    orderBy: [{ category: { sortOrder: 'asc' } }, { sortOrder: 'asc' }],
    select: menuItemListSelect,
  })
  return items.map(toMenuListItem)
}

/**
 * Single item for /menu/[slug]. Returns null for both "no such slug" and
 * "exists but not currently available/deleted" — the caller (the page) is
 * responsible for calling notFound(), matching the not-found-vs-null split
 * already used by the reservation/contact admin detail pages.
 *
 * isAvailable / category.isActive are re-checked here rather than trusted
 * from a prior list fetch, since a detail page can be reached directly
 * (bookmark, shared link), bypassing the list query entirely.
 */
export async function getMenuItemBySlug(slug: string): Promise<MenuListItem | null> {
  const item = await prisma.menuItem.findFirst({
    where: {
      slug,
      isAvailable: true,
      deletedAt: null,
      category: { isActive: true, deletedAt: null },
    },
    select: menuItemListSelect,
  })
  return item ? toMenuListItem(item) : null
}
