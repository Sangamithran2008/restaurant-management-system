'use server'

import { revalidatePath } from 'next/cache'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth/guards'
import { OFFER_MANAGE_ROLES } from '@/lib/auth/rbac'
import {
  createOfferSchema,
  updateOfferSchema,
  listOffersQuerySchema,
  type ListOffersQuery,
} from '@/lib/validations/offer.schema'

// ============================================================================
// Offer Server Actions (Admin — Phase 7 Unit 3)
// ----------------------------------------------------------------------------
// Same conventions as menu.actions.ts / reservation.actions.ts /
// contact.actions.ts: every action re-validates with Zod server-side and
// returns a plain serializable result rather than throwing for expected
// failure cases. Authorization uses lib/auth/guards.ts's requireRole —
// never a client-sent role.
//
// Unlike menu.actions.ts, there is no image upload helper here: Offer's
// imageUrl is taken as a plain URL field (see lib/validations/offer.schema.ts).
// No offer-images Storage bucket is provisioned in
// supabase/sql/003_storage_buckets.sql, and provisioning one is a storage/
// migration change out of scope for this unit's "reuse existing
// architecture, no new infrastructure" constraint — see the Known
// Limitations section of PHASE_7_UNIT_3_DELIVERABLE_REPORT.md.
// ============================================================================

export type ActionResult<T = undefined> =
  | ({ success: true } & (T extends undefined ? { data?: T } : { data: T }))
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

function readBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key)
  return value === 'on' || value === 'true'
}

/** '' / undefined -> null, otherwise the trimmed string. Matches the nullable String? columns on Offer. */
function emptyToNull(value: string | undefined): string | null {
  if (!value) return null
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

/** Datetime-local string ('' / undefined allowed) -> Date | null, for Offer.validFrom / Offer.validTo. */
function toDateOrNull(value: string | undefined): Date | null {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

// ----------------------------------------------------------------------------
// List Offers — Staff/Admin (paginated, filterable, sortable). Mirrors
// listMenuItemsAdminAction.
// ----------------------------------------------------------------------------
export async function listOffersAdminAction(query: Partial<ListOffersQuery>) {
  await requireRole(OFFER_MANAGE_ROLES)

  const parsed = listOffersQuerySchema.safeParse(query)
  if (!parsed.success) {
    return { items: [], total: 0, page: 1, pageSize: 20, totalPages: 0 }
  }
  const { page, pageSize, discountType, activeState, featured, status, search, sortBy, sortDir } =
    parsed.data

  const where: Prisma.OfferWhereInput = {
    deletedAt: status === 'deleted' ? { not: null } : null,
    ...(discountType && { discountType }),
    ...(activeState === 'active' && { isActive: true }),
    ...(activeState === 'inactive' && { isActive: false }),
    ...(featured === 'featured' && { isFeatured: true }),
    ...(featured === 'unfeatured' && { isFeatured: false }),
    ...(search && {
      OR: [
        { title: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ],
    }),
  }

  const [items, total] = await prisma.$transaction([
    prisma.offer.findMany({
      where,
      orderBy: { [sortBy]: sortDir } as Prisma.OfferOrderByWithRelationInput,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.offer.count({ where }),
  ])

  return {
    items: items.map((item) => ({ ...item, discountValue: item.discountValue.toNumber() })),
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

// ----------------------------------------------------------------------------
// Get Offer — Staff/Admin. Deliberately ignores deletedAt (unlike a public
// query would) so the Edit page can open and restore a soft-deleted offer,
// same as getMenuItemAdminAction.
// ----------------------------------------------------------------------------
export async function getOfferAdminAction(id: string) {
  await requireRole(OFFER_MANAGE_ROLES)

  const offer = await prisma.offer.findUnique({ where: { id } })
  if (!offer) return null
  return { ...offer, discountValue: offer.discountValue.toNumber() }
}

// ----------------------------------------------------------------------------
// Create Offer
// ----------------------------------------------------------------------------
export async function createOfferAction(
  _prevState: ActionResult<{ id: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }>> {
  const profile = await requireRole(OFFER_MANAGE_ROLES)

  const raw = {
    title: formData.get('title'),
    tag: formData.get('tag'),
    description: formData.get('description'),
    code: formData.get('code'),
    detail: formData.get('detail'),
    imageUrl: formData.get('imageUrl'),
    discountType: formData.get('discountType'),
    discountValue: formData.get('discountValue'),
    isFeatured: readBoolean(formData, 'isFeatured'),
    isActive: readBoolean(formData, 'isActive'),
    validFrom: formData.get('validFrom'),
    validTo: formData.get('validTo'),
    usageLimit: formData.get('usageLimit') || undefined,
  }

  const parsed = createOfferSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  try {
    const created = await prisma.$transaction(async (tx) => {
      const offer = await tx.offer.create({
        data: {
          title: parsed.data.title,
          tag: emptyToNull(parsed.data.tag),
          description: parsed.data.description,
          code: parsed.data.code,
          detail: emptyToNull(parsed.data.detail),
          imageUrl: emptyToNull(parsed.data.imageUrl),
          discountType: parsed.data.discountType,
          discountValue: parsed.data.discountValue,
          isFeatured: parsed.data.isFeatured,
          isActive: parsed.data.isActive,
          validFrom: toDateOrNull(parsed.data.validFrom),
          validTo: toDateOrNull(parsed.data.validTo),
          usageLimit: parsed.data.usageLimit ?? null,
        },
        select: { id: true },
      })
      await tx.auditLog.create({
        data: {
          actorId: profile.id,
          action: 'OFFER_CREATED',
          entityType: 'Offer',
          entityId: offer.id,
        },
      })
      return offer
    })

    revalidatePath('/admin/offers')
    return { success: true, data: { id: created.id } }
  } catch (error) {
    // P2002 = unique constraint violation. The only unique constraint that
    // can fire on this insert is Offer.code.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return {
        success: false,
        error: 'That code is already in use by another offer.',
        fieldErrors: { code: ['Code must be unique'] },
      }
    }
    console.error('createOfferAction failed:', error)
    return { success: false, error: 'Something went wrong. Please try again.' }
  }
}

// ----------------------------------------------------------------------------
// Update Offer
// ----------------------------------------------------------------------------
export async function updateOfferAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const profile = await requireRole(OFFER_MANAGE_ROLES)

  const raw = {
    id: formData.get('id'),
    title: formData.get('title'),
    tag: formData.get('tag'),
    description: formData.get('description'),
    code: formData.get('code'),
    detail: formData.get('detail'),
    imageUrl: formData.get('imageUrl'),
    discountType: formData.get('discountType'),
    discountValue: formData.get('discountValue'),
    isFeatured: readBoolean(formData, 'isFeatured'),
    isActive: readBoolean(formData, 'isActive'),
    validFrom: formData.get('validFrom'),
    validTo: formData.get('validTo'),
    usageLimit: formData.get('usageLimit') || undefined,
  }

  const parsed = updateOfferSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const existing = await prisma.offer.findUnique({ where: { id: parsed.data.id } })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Offer not found.' }
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.offer.update({
        where: { id: parsed.data.id },
        data: {
          title: parsed.data.title,
          tag: emptyToNull(parsed.data.tag),
          description: parsed.data.description,
          code: parsed.data.code,
          detail: emptyToNull(parsed.data.detail),
          imageUrl: emptyToNull(parsed.data.imageUrl),
          discountType: parsed.data.discountType,
          discountValue: parsed.data.discountValue,
          isFeatured: parsed.data.isFeatured,
          isActive: parsed.data.isActive,
          validFrom: toDateOrNull(parsed.data.validFrom),
          validTo: toDateOrNull(parsed.data.validTo),
          usageLimit: parsed.data.usageLimit ?? null,
        },
      })
      await tx.auditLog.create({
        data: {
          actorId: profile.id,
          action: 'OFFER_UPDATED',
          entityType: 'Offer',
          entityId: parsed.data.id,
        },
      })
    })

    revalidatePath('/admin/offers')
    return { success: true }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return {
        success: false,
        error: 'That code is already in use by another offer.',
        fieldErrors: { code: ['Code must be unique'] },
      }
    }
    console.error('updateOfferAction failed:', error)
    return { success: false, error: 'Something went wrong. Please try again.' }
  }
}

// ----------------------------------------------------------------------------
// Toggle Active — quick action from the list row, no full form needed
// ----------------------------------------------------------------------------
export async function toggleOfferActiveAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(OFFER_MANAGE_ROLES)

  const existing = await prisma.offer.findUnique({
    where: { id },
    select: { isActive: true, deletedAt: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Offer not found.' }
  }

  await prisma.$transaction([
    prisma.offer.update({ where: { id }, data: { isActive: !existing.isActive } }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: existing.isActive ? 'OFFER_MARKED_INACTIVE' : 'OFFER_MARKED_ACTIVE',
        entityType: 'Offer',
        entityId: id,
      },
    }),
  ])

  revalidatePath('/admin/offers')
  return { success: true }
}

// ----------------------------------------------------------------------------
// Toggle Featured — quick action from the list row, no full form needed
// ----------------------------------------------------------------------------
export async function toggleOfferFeaturedAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(OFFER_MANAGE_ROLES)

  const existing = await prisma.offer.findUnique({
    where: { id },
    select: { isFeatured: true, deletedAt: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Offer not found.' }
  }

  await prisma.$transaction([
    prisma.offer.update({ where: { id }, data: { isFeatured: !existing.isFeatured } }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: existing.isFeatured ? 'OFFER_UNFEATURED' : 'OFFER_FEATURED',
        entityType: 'Offer',
        entityId: id,
      },
    }),
  ])

  revalidatePath('/admin/offers')
  return { success: true }
}

// ----------------------------------------------------------------------------
// Delete Offer — Staff/Admin (soft delete; matches the schema's deletedAt
// convention, same as deleteMenuItemAction, so historical Order.offerId
// references never break)
// ----------------------------------------------------------------------------
export async function deleteOfferAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(OFFER_MANAGE_ROLES)

  const existing = await prisma.offer.findUnique({
    where: { id },
    select: { deletedAt: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Offer not found.' }
  }

  await prisma.$transaction([
    prisma.offer.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: 'OFFER_DELETED',
        entityType: 'Offer',
        entityId: id,
      },
    }),
  ])

  revalidatePath('/admin/offers')
  return { success: true }
}

// ----------------------------------------------------------------------------
// Restore Offer — reverses a soft delete. Note: the offer comes back with
// isActive left as it was set at delete time (false); staff toggle it back
// on explicitly, so a restore never silently re-activates a coupon code.
// ----------------------------------------------------------------------------
export async function restoreOfferAction(id: string): Promise<ActionResult> {
  const profile = await requireRole(OFFER_MANAGE_ROLES)

  const existing = await prisma.offer.findUnique({
    where: { id },
    select: { deletedAt: true },
  })
  if (!existing || !existing.deletedAt) {
    return { success: false, error: 'Offer is not deleted.' }
  }

  await prisma.$transaction([
    prisma.offer.update({ where: { id }, data: { deletedAt: null } }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: 'OFFER_RESTORED',
        entityType: 'Offer',
        entityId: id,
      },
    }),
  ])

  revalidatePath('/admin/offers')
  return { success: true }
}
