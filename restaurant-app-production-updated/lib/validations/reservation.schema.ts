import { z } from 'zod'
import { ReservationStatus } from '@prisma/client'
import { timeStringToMinutes } from '@/lib/reservation/hours'

// ============================================================================
// Reservation Validation Schemas
// ----------------------------------------------------------------------------
// Shared between React Hook Form (client) and Server Actions (server, the
// only validation that's actually trusted). Opening-hours and availability
// checks are NOT done here — they need a DB read (Settings, RestaurantTable)
// so they run separately in lib/reservation/availability.ts after this
// shape-level validation passes.
// ============================================================================

const MAX_GUESTS_HARD_CAP = 20 // above this, direct the guest to call — no single table realistically seats more

// "YYYY-MM-DD" from a <input type="date">, parsed as a calendar date only
// (no time component) to match the Prisma `@db.Date` column.
const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date')
  .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()), 'Enter a valid date')
  .refine((value) => {
    const today = new Date()
    const todayUTC = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()))
    return new Date(`${value}T00:00:00Z`) >= todayUTC
  }, 'Reservation date cannot be in the past')
  .refine((value) => {
    // Reasonable upper bound — prevents someone abusing the form to spam
    // reservations years out.
    const maxDate = new Date()
    maxDate.setUTCMonth(maxDate.getUTCMonth() + 3)
    return new Date(`${value}T00:00:00Z`) <= maxDate
  }, 'Reservations can only be made up to 3 months in advance')

const timeStringSchema = z
  .string()
  .refine((value) => timeStringToMinutes(value) !== null, 'Enter a valid time (e.g. 7:30 PM)')

export const createReservationSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/, 'Enter a valid phone number'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  guests: z.coerce
    .number()
    .int('Guest count must be a whole number')
    .min(1, 'At least 1 guest is required')
    .max(MAX_GUESTS_HARD_CAP, `For parties over ${MAX_GUESTS_HARD_CAP}, please call us directly`),
  date: dateStringSchema,
  time: timeStringSchema,
  specialRequest: z.string().trim().max(500, 'Keep special requests under 500 characters').optional().or(z.literal('')),
  // Honeypot — see lib/validations/auth.schema.ts for the same pattern.
  website: z.string().max(0).optional().or(z.literal('')),
})

export type CreateReservationInput = z.infer<typeof createReservationSchema>

export const updateReservationStatusSchema = z.object({
  reservationId: z.string().uuid(),
  status: z.nativeEnum(ReservationStatus),
  cancelledReason: z.string().trim().max(500).optional(),
})

export const cancelReservationSchema = z.object({
  reservationId: z.string().uuid(),
  cancelledReason: z.string().trim().max(500).optional(),
})

export const listReservationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(ReservationStatus).optional(),
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  search: z.string().trim().max(200).optional(), // matches name/email/phone
  sortBy: z.enum(['date', 'createdAt', 'status']).default('date'),
  sortDir: z.enum(['asc', 'desc']).default('asc'),
})

export type ListReservationsQuery = z.infer<typeof listReservationsQuerySchema>
