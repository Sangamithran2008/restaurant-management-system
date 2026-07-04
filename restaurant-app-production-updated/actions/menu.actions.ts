'use server'

import { revalidatePath } from 'next/cache'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth/guards'
import { MENU_MANAGE_ROLES } from '@/lib/auth/rbac'
import { uploadMenuItemImage, deleteMenuItemImage } from '@/lib/menu/storage'
import {
  createMenuItemSchema,
  updateMenuItemSchema,
  listMenuItemsQuerySchema,
  type ListMenuItemsQuery,
} from '@/lib/validations/menu.schema'

// ============================================================================
// Menu Item Server Actions (Admin — Phase 7 Unit 2)
// ----------------------------------------------------------------------------
// Same conventions as reservation.actions.ts / contact.actions.ts: every
// action re-validates with Zod server-side and returns a plain serializable
// result rather than throwing for expected failure cases. Authorization
// uses lib/auth/guards.ts's requireRole — never a client-sent role.
// ============================================================================

export type ActionResult<T = undefined> =
  | ({ success: true } & (T extends undefined ? { data?: T } : { data: T }))
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

/** "chef's special, seasonal" -> ["chef's special", "seasonal"] — matches MenuItem.tags: String[]. */
function parseTags(raw: string | undefined): string[] {
  if (!raw) return []
  return raw
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean)
}

function readBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key)
  return value === 'on' || value === 'true'
}

// ----------------------------------------------------------------------------
// List Menu Items — Staff/Admin (paginated, filterable, sortable). Mirrors
// listReservationsAction / listContactMessagesAction.
// ----------------------------------------------------------------------------
export async function listMenuItemsAdminAction(query: Partial<ListMenuItemsQuery>) {
  await requireRole(MENU_MANAGE_ROLES)

  const parsed = listMenuItemsQuerySchema.safeParse(query)
  if (!parsed.success) {
    return { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 }
  }
  const { page, pageSize, categoryId, availability, status, search, sortBy, sortDir } = parsed.data

  const where: Prisma.MenuItemWhereInput = {
    deletedAt: status === 'deleted' ? { not: null } : null,
    ...(categoryId && { categoryId }),
    ...(availability === 'available' && { isAvailable: true }),
    ...(availability === 'unavailable' && { isAvailable: false }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ],
    }),
  }

  const [items, total] = await prisma.$transaction([
    prisma.menuItem.findMany({
      where,
      orderBy: { [sortBy]: sortDir } as Prisma.MenuItemOrderByWithRelationInput,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { category: { select: { name: true, slug: true } } },
    }),
    prisma.menuItem.count({ where }),
  ])

  return {
    items: items.map((item) => ({ ...item, price: item.price.toNumber() })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

// ----------------------------------------------------------------------------
// Get Menu Item — Staff/Admin. Unlike lib/menu/queries.ts's
// getMenuItemBySlug (public-facing, filters out unavailable/deleted), this
// deliberately ignores isAvailable/deletedAt so the Edit page can open and
// restore a soft-deleted or currently-unavailable item.
// ----------------------------------------------------------------------------
export async function getMenuItemAdminAction(id: string) {
  await requireRole(MENU_MANAGE_ROLES)

  const item = await prisma.menuItem.findUnique({ where: { id } })
  if (!item) return null
  return { ...item, price: item.price.toNumber() }
}

// ----------------------------------------------------------------------------
// Create Menu Item
// ----------------------------------------------------------------------------
export async function createMenuItemAction(
  _prevState: ActionResult<{ id: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const profile = await requireRole(MENU_MANAGE_ROLES)

  const raw = {
    categoryId: formData.get('categoryId'),
    name: formData.get('name'),
    slug: formData.get('slug'),
    description: formData.get('description'),
    price: formData.get('price'),
    isVeg: readBoolean(formData, 'isVeg'),
    spiceLevel: formData.get('spiceLevel'),
    isPopular: readBoolean(formData, 'isPopular'),
    isAvailable: readBoolean(formData, 'isAvailable'),
    tags: formData.get('tags'),
    sortOrder: formData.get('sortOrder'),
  }

  const parsed = createMenuItemSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const category = await prisma.menuCategory.findUnique({
    where: { id: parsed.data.categoryId },
    select: { deletedAt: true },
  })
  if (!category || category.deletedAt) {
    return { success: false, error: 'Selected category no longer exists.' }
  }

  let imageUrl: string | null = null
  const imageFile = formData.get('image')
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadMenuItemImage(imageFile)
    if (!uploaded.ok) return { success: false, error: uploaded.error }
    imageUrl = uploaded.publicUrl
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const item = await tx.menuItem.create({
        data: {
          categoryId: parsed.data.categoryId,
          name: parsed.data.name,
          slug: parsed.data.slug,
          description: parsed.data.description,
          price: parsed.data.price,
          imageUrl,
          isVeg: parsed.data.isVeg,
          spiceLevel: parsed.data.spiceLevel,
          isPopular: parsed.data.isPopular,
          isAvailable: parsed.data.isAvailable,
          tags: parseTags(parsed.data.tags),
          sortOrder: parsed.data.sortOrder,
        },
        select: { id: true },
      })
      await tx.auditLog.create({
        data: {
          actorId: profile.id,
          action: 'MENU_ITEM_CREATED',
          entityType: 'MenuItem',
          entityId: item.id,
        },
      })
      return item
    })

    revalidatePath('/admin/menu')
    revalidatePath('/menu')
    return { success: true, data: { id: created.id } }
  } catch (error) {
    // Don't orphan the uploaded file if the DB write failed.
    if (imageUrl) await deleteMenuItemImage(imageUrl)

    // P2002 = unique constraint violation. The only unique constraint that
    // can fire on this insert is MenuItem.slug.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return {
        success: false,
        error: 'That slug is already in use by another menu item.',
        fieldErrors: { slug: ['Slug must be unique'] },
      }
    }
    console.error('createMenuItemAction failed:', error)
    return { success: false, error: 'Something went wrong. Please try again.' }
  }
}

// ----------------------------------------------------------------------------
// Update Menu Item
// ----------------------------------------------------------------------------
export async function updateMenuItemAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const profile = await requireRole(MENU_MANAGE_ROLES)

  const raw = {
    id: formData.get('id'),
    categoryId: formData.get('categoryId'),
    name: formData.get('name'),
    slug: formData.get('slug'),
    description: formData.get('description'),
    price: formData.get('price'),
    isVeg: readBoolean(formData, 'isVeg'),
    spiceLevel: formData.get('spiceLevel'),
    isPopular: readBoolean(formData, 'isPopular'),
    isAvailable: readBoolean(formData, 'isAvailable'),
    tags: formData.get('tags'),
    sortOrder: formData.get('sortOrder'),
    removeImage: readBoolean(formData, 'removeImage'),
  }

  const parsed = updateMenuItemSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const existing = await prisma.menuItem.findUnique({ where: { id: parsed.data.id } })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Menu item not found.' }
  }

  const category = await prisma.menuCategory.findUnique({
    where: { id: parsed.data.categoryId },
    select: { deletedAt: true },
  })
  if (!category || category.deletedAt) {
    return { success: false, error: 'Selected category no longer exists.' }
  }

  let imageUrl = existing.imageUrl
  let newlyUploadedUrl: string | null = null
  const imageFile = formData.get('image')
  if (imageFile instanceof File && imageFile.size > 0) {
    const uploaded = await uploadMenuItemImage(imageFile)
    if (!uploaded.ok) return { success: false, error: uploaded.error }
    imageUrl = uploaded.publicUrl
    newlyUploadedUrl = uploaded.publicUrl
  } else if (parsed.data.removeImage) {
    imageUrl = null
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.menuItem.update({
        where: { id: parsed.data.id },
        data: {
          categoryId: parsed.data.categoryId,
          name: parsed.data.name,
          slug: parsed.data.slug,
          description: parsed.data.description,
          price: parsed.data.price,
          imageUrl,
          isVeg: parsed.data.isVeg,
          spiceLevel: parsed.data.spiceLevel,
          isPopular: parsed.data.isPopular,
          isAvailable: parsed.data.isAvailable,
          tags: parseTags(parsed.data.tags),
          sortOrder: parsed.data.sortOrder,
        },
      })
      await tx.auditLog.create({
        data: {
          actorId: profile.id,
          action: 'MENU_ITEM_UPDATED',
          entityType: 'MenuItem',
          entityId: parsed.data.id,
        },
      })
    })

    // Clean up the previous image only after the DB write commits, so a
    // failed transaction never orphans a still-referenced image.
    if (existing.imageUrl && existing.imageUrl !== imageUrl) {
      await deleteMenuItemImage(existing.imageUrl)
    }

    revalidatePath('/admin/menu')
    revalidatePath('/menu')
    revalidatePath(`/menu/${parsed.data.slug}`)
    if (existing.slug !== parsed.data.slug) revalidatePath(`/menu/${existing.slug}`)
    return { success: true }
  } catch (error) {
    if (newlyUploadedUrl) await deleteMenuItemImage(newlyUploadedUrl)

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return {
        success: false,
        error: 'That slug is already in use by another menu item.',
        fieldErrors: { slug: ['Slug must be unique'] },
      }
    }
    console.error('updateMenuItemAction failed:', error)
    return { success: false, error: 'Something went wrong. Please try again.' }
  }
}

// ----------------------------------------------------------------------------
// Toggle Availability — quick action from the list row, no full form needed
// ----------------------------------------------------------------------------
export async function toggleMenuItemAvailabilityAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(MENU_MANAGE_ROLES)

  const existing = await prisma.menuItem.findUnique({
    where: { id },
    select: { isAvailable: true, deletedAt: true, slug: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Menu item not found.' }
  }

  await prisma.$transaction([
    prisma.menuItem.update({ where: { id }, data: { isAvailable: !existing.isAvailable } }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: existing.isAvailable ? 'MENU_ITEM_MARKED_UNAVAILABLE' : 'MENU_ITEM_MARKED_AVAILABLE',
        entityType: 'MenuItem',
        entityId: id,
      },
    }),
  ])

  revalidatePath('/admin/menu')
  revalidatePath('/menu')
  revalidatePath(`/menu/${existing.slug}`)
  return { success: true }
}

// ----------------------------------------------------------------------------
// Delete Menu Item — Staff/Admin (soft delete; matches the schema's
// deletedAt convention, same as deleteReservationAction /
// deleteContactMessageAction, so historical OrderItem references never
// break)
// ----------------------------------------------------------------------------
export async function deleteMenuItemAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(MENU_MANAGE_ROLES)

  const existing = await prisma.menuItem.findUnique({
    where: { id },
    select: { deletedAt: true, slug: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Menu item not found.' }
  }

  await prisma.$transaction([
    prisma.menuItem.update({
      where: { id },
      data: { deletedAt: new Date(), isAvailable: false },
    }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: 'MENU_ITEM_DELETED',
        entityType: 'MenuItem',
        entityId: id,
      },
    }),
  ])

  revalidatePath('/admin/menu')
  revalidatePath('/menu')
  revalidatePath(`/menu/${existing.slug}`)
  return { success: true }
}

// ----------------------------------------------------------------------------
// Restore Menu Item — reverses a soft delete. Note: the item comes back
// with isAvailable left as it was set at delete time (false); staff toggle
// it back on explicitly, so a restore never silently re-publishes an item.
// ----------------------------------------------------------------------------
export async function restoreMenuItemAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(MENU_MANAGE_ROLES)

  const existing = await prisma.menuItem.findUnique({
    where: { id },
    select: { deletedAt: true },
  })
  if (!existing || !existing.deletedAt) {
    return { success: false, error: 'Menu item is not deleted.' }
  }

  await prisma.$transaction([
    prisma.menuItem.update({ where: { id }, data: { deletedAt: null } }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: 'MENU_ITEM_RESTORED',
        entityType: 'MenuItem',
        entityId: id,
      },
    }),
  ])

  revalidatePath('/admin/menu')
  revalidatePath('/menu')
  return { success: true }
}
