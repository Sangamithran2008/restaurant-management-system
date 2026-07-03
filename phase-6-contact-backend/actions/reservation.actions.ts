'use server'

import { revalidatePath } from 'next/cache'
import { Prisma, ReservationStatus } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getOptionalUser, requireRole, requireUser } from '@/lib/auth/guards'
import { STAFF_ROLES, RESERVATION_DELETE_ROLES } from '@/lib/auth/rbac'
import { checkAvailability, availabilityReasonMessage } from '@/lib/reservation/availability'
import { isWithinCancellationWindow, CUSTOMER_CANCELLATION_CUTOFF_HOURS } from '@/lib/reservation/hours'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import {
  createReservationSchema,
  cancelReservationSchema,
  updateReservationStatusSchema,
  listReservationsQuerySchema,
  type ListReservationsQuery,
} from '@/lib/validations/reservation.schema'

// ============================================================================
// Reservation Server Actions
// ----------------------------------------------------------------------------
// Every action re-validates with Zod server-side and returns a plain
// serializable result rather than throwing for expected failure cases, so
// the calling form can render the error inline. Ownership/role checks use
// the guards from Phase 4 (lib/auth/guards.ts) — never trust a client-sent
// role or user id.
// ============================================================================

export type ActionResult<T = undefined> =
  | ({ success: true } & (T extends undefined ? { data?: T } : { data: T }))
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

// ----------------------------------------------------------------------------
// Create Reservation (public — guests and signed-in customers both allowed,
// matching the existing RLS policy `reservations_public_insert`)
// ----------------------------------------------------------------------------
export async function createReservationAction(
  _prevState: ActionResult<{ id: string; tableLabel: string }> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string; tableLabel: string }>> {
  const ip = await getClientIp()
  if (!checkRateLimit(`reservation:create:${ip}`, 5, 10 * 60 * 1000)) {
    return { success: false, error: 'Too many reservation attempts. Please try again in a few minutes.' }
  }

  const raw = {
    name: formData.get('name'),
    phone: formData.get('phone'),
    email: formData.get('email'),
    guests: formData.get('guests'),
    date: formData.get('date'),
    time: formData.get('time'),
    specialRequest: formData.get('specialRequest'),
    website: formData.get('website'),
  }

  const parsed = createReservationSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  // Honeypot tripped — silently succeed without writing anything, so the
  // bot gets no signal that it was caught.
  if (parsed.data.website) {
    return { success: true, data: { id: 'noop', tableLabel: '' } }
  }

  const { name, phone, email, guests, date, time, specialRequest } = parsed.data
  const reservationDate = new Date(`${date}T00:00:00Z`)

  const availability = await checkAvailability(reservationDate, time, guests)
  if (!availability.available) {
    return { success: false, error: availabilityReasonMessage(availability.reason) }
  }

  const profile = await getOptionalUser() // links the reservation to an account if the guest happens to be signed in

  try {
    const reservation = await prisma.reservation.create({
      data: {
        userId: profile?.id ?? null,
        tableId: availability.tableId,
        name,
        phone,
        email,
        guests,
        date: reservationDate,
        time,
        specialRequest: specialRequest || null,
        status: 'PENDING',
      },
      select: { id: true },
    })

    // Integration point for Phase 6+: email/WhatsApp/SMS confirmation.
    // Deliberately not implemented yet per Phase 5 scope — queue a
    // notification_logs row here once a provider is wired in, e.g.:
    //   await prisma.notificationLog.create({ data: { channel: 'EMAIL', recipient: email, template: 'reservation_confirmation', payload: { reservationId: reservation.id } } })

    revalidatePath('/admin/reservations')
    if (profile) revalidatePath('/account/reservations')

    return { success: true, data: { id: reservation.id, tableLabel: availability.tableLabel } }
  } catch (error) {
    // P2002 = unique constraint violation. The only unique constraint that
    // can fire on this insert is reservations_table_slot_unique (see
    // supabase/sql/004_restaurant_tables.sql) — meaning another request
    // grabbed the last free table for this slot in the race window between
    // our availability check and this insert.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return {
        success: false,
        error: 'That time slot was just booked by someone else. Please try a different time.',
      }
    }
    console.error('createReservationAction failed:', error)
    return { success: false, error: 'Something went wrong. Please try again.' }
  }
}

// ----------------------------------------------------------------------------
// Cancel Reservation — Authenticated Customer (owns the account the
// reservation was made under)
// ----------------------------------------------------------------------------
export async function cancelMyReservationAction(
  reservationId: string,
): Promise<ActionResult> {
  const parsed = cancelReservationSchema.safeParse({ reservationId })
  if (!parsed.success) {
    return { success: false, error: 'Invalid reservation.' }
  }

  const profile = await requireUser()

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    select: { userId: true, status: true, deletedAt: true, date: true, time: true },
  })

  if (!reservation || reservation.deletedAt) {
    return { success: false, error: 'Reservation not found.' }
  }
  if (reservation.userId !== profile.id) {
    // Same message as "not found" — do not reveal that a reservation with
    // this id exists but belongs to someone else.
    return { success: false, error: 'Reservation not found.' }
  }
  if (reservation.status === 'CANCELLED' || reservation.status === 'COMPLETED') {
    return { success: false, error: `This reservation is already ${reservation.status.toLowerCase()} and can't be cancelled.` }
  }
  if (!isWithinCancellationWindow(reservation.date, reservation.time)) {
    return {
      success: false,
      error: `Reservations can only be self-cancelled at least ${CUSTOMER_CANCELLATION_CUTOFF_HOURS} hours in advance. Please call us to cancel this one.`,
    }
  }

  await prisma.reservation.update({
    where: { id: reservationId },
    data: { status: 'CANCELLED', cancelledReason: 'Cancelled by customer' },
  })

  revalidatePath('/account/reservations')
  revalidatePath('/admin/reservations')
  return { success: true }
}

// ----------------------------------------------------------------------------
// Cancel Reservation — Guest (no session; proves ownership with id + email)
// ----------------------------------------------------------------------------
// The reservation UUID is unguessable and the email must match the one on
// file — the same proof-of-ownership pattern the Phase 3 RLS write-up
// anticipated ("a dedicated Server Action running as the service role with
// its own ownership check, not a direct RLS update, since guest
// reservations have no auth.uid() to match against").
export async function cancelGuestReservationAction(
  reservationId: string,
  email: string,
): Promise<ActionResult> {
  const parsed = cancelReservationSchema.safeParse({ reservationId })
  if (!parsed.success || !email) {
    return { success: false, error: 'Invalid reservation.' }
  }

  const ip = await getClientIp()
  if (!checkRateLimit(`reservation:guest-cancel:${ip}`, 10, 10 * 60 * 1000)) {
    return { success: false, error: 'Too many attempts. Please try again in a few minutes.' }
  }

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    select: { email: true, status: true, deletedAt: true, date: true, time: true },
  })

  if (
    !reservation ||
    reservation.deletedAt ||
    reservation.email.toLowerCase() !== email.trim().toLowerCase()
  ) {
    return { success: false, error: 'Reservation not found. Check your confirmation email for the correct link.' }
  }
  if (reservation.status === 'CANCELLED' || reservation.status === 'COMPLETED') {
    return { success: false, error: `This reservation is already ${reservation.status.toLowerCase()} and can't be cancelled.` }
  }
  if (!isWithinCancellationWindow(reservation.date, reservation.time)) {
    return {
      success: false,
      error: `Reservations can only be self-cancelled at least ${CUSTOMER_CANCELLATION_CUTOFF_HOURS} hours in advance. Please call us to cancel this one.`,
    }
  }

  await prisma.reservation.update({
    where: { id: reservationId },
    data: { status: 'CANCELLED', cancelledReason: 'Cancelled by guest' },
  })

  revalidatePath('/admin/reservations')
  return { success: true }
}

// ----------------------------------------------------------------------------
// Get Reservation — owner or staff
// ----------------------------------------------------------------------------
export async function getReservationAction(reservationId: string) {
  const profile = await requireUser()

  const reservation = await prisma.reservation.findUnique({
    where: { id: reservationId },
    include: { table: { select: { label: true, capacity: true, location: true } } },
  })

  if (!reservation || reservation.deletedAt) return null

  const isOwner = reservation.userId === profile.id
  const isStaffMember = STAFF_ROLES.includes(profile.role)
  if (!isOwner && !isStaffMember) return null

  return reservation
}

// ----------------------------------------------------------------------------
// List My Reservations — authenticated customer
// ----------------------------------------------------------------------------
export async function listMyReservationsAction() {
  const profile = await requireUser()

  return prisma.reservation.findMany({
    where: { userId: profile.id, deletedAt: null },
    orderBy: { date: 'desc' },
    include: { table: { select: { label: true } } },
  })
}

// ----------------------------------------------------------------------------
// List Reservations — Staff/Admin (paginated, filterable, sortable)
// ----------------------------------------------------------------------------
export async function listReservationsAction(query: Partial<ListReservationsQuery>) {
  await requireRole(STAFF_ROLES)

  const parsed = listReservationsQuerySchema.safeParse(query)
  if (!parsed.success) {
    return { reservations: [], total: 0, page: 1, pageSize: 20, totalPages: 0 }
  }
  const { page, pageSize, status, dateFrom, dateTo, search, sortBy, sortDir } = parsed.data

  const where: Prisma.ReservationWhereInput = {
    deletedAt: null,
    ...(status && { status }),
    ...(dateFrom || dateTo
      ? {
          date: {
            ...(dateFrom && { gte: new Date(`${dateFrom}T00:00:00Z`) }),
            ...(dateTo && { lte: new Date(`${dateTo}T00:00:00Z`) }),
          },
        }
      : {}),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search, mode: 'insensitive' } },
      ],
    }),
  }

  const [reservations, total] = await prisma.$transaction([
    prisma.reservation.findMany({
      where,
      orderBy: { [sortBy]: sortDir } as Prisma.ReservationOrderByWithRelationInput,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { table: { select: { label: true } } },
    }),
    prisma.reservation.count({ where }),
  ])

  return {
    reservations,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  }
}

// ----------------------------------------------------------------------------
// Update Reservation Status — Staff/Admin
// ----------------------------------------------------------------------------
export async function updateReservationStatusAction(
  reservationId: string,
  status: ReservationStatus,
  cancelledReason?: string,
): Promise<ActionResult> {
  await requireRole(STAFF_ROLES)

  const parsed = updateReservationStatusSchema.safeParse({ reservationId, status, cancelledReason })
  if (!parsed.success) {
    return { success: false, error: 'Invalid input.' }
  }

  const existing = await prisma.reservation.findUnique({
    where: { id: reservationId },
    select: { deletedAt: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Reservation not found.' }
  }

  await prisma.reservation.update({
    where: { id: reservationId },
    data: {
      status: parsed.data.status,
      confirmedAt: parsed.data.status === 'CONFIRMED' ? new Date() : undefined,
      cancelledReason: parsed.data.status === 'CANCELLED' ? (parsed.data.cancelledReason ?? 'Cancelled by staff') : undefined,
    },
  })

  revalidatePath('/admin/reservations')
  revalidatePath('/account/reservations')
  return { success: true }
}

// ----------------------------------------------------------------------------
// Delete Reservation — Admin only (soft delete; matches the schema's
// deletedAt convention so historical data/audit trail survives)
// ----------------------------------------------------------------------------
export async function deleteReservationAction(reservationId: string): Promise<ActionResult> {
  const profile = await requireRole(RESERVATION_DELETE_ROLES)

  const existing = await prisma.reservation.findUnique({
    where: { id: reservationId },
    select: { deletedAt: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Reservation not found.' }
  }

  await prisma.$transaction([
    prisma.reservation.update({
      where: { id: reservationId },
      data: { deletedAt: new Date() },
    }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: 'RESERVATION_DELETED',
        entityType: 'Reservation',
        entityId: reservationId,
      },
    }),
  ])

  revalidatePath('/admin/reservations')
  return { success: true }
}
