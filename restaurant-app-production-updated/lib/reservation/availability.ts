import 'server-only'
import { prisma } from '@/lib/prisma'
import { isWithinOpeningHours } from '@/lib/reservation/hours'

// ============================================================================
// Availability Checking
// ----------------------------------------------------------------------------
// Single-table assignment: picks the SMALLEST active table whose capacity
// covers the party size and that has no active (non-cancelled,
// non-deleted) reservation at that exact date+time. This is a
// check-then-reserve pattern with an inherent race window between the
// check and the insert under concurrent requests; the actual guarantee
// against double-booking is the partial unique index added in
// supabase/sql/004_restaurant_tables.sql
// (table_id, date, time WHERE status <> 'CANCELLED'), which the caller
// (actions/reservation.actions.ts) must catch a P2002 violation from and
// retry/report on. This function narrows the race window and gives a
// pre-emptive friendly "fully booked" message in the common case; it does
// not replace the DB constraint.
// ============================================================================

export type AvailabilityResult =
  | { available: true; tableId: string; tableLabel: string }
  | { available: false; reason: 'closed' | 'fully_booked' | 'no_tables_configured' }

export async function checkAvailability(
  date: Date,
  time: string,
  guests: number,
): Promise<AvailabilityResult> {
  const settings = await prisma.settings.findFirst({
    select: { openingHours: true },
  })

  if (!settings || !isWithinOpeningHours(settings.openingHours, date, time)) {
    return { available: false, reason: 'closed' }
  }

  // Smallest-fit-first: a party of 2 shouldn't consume an 8-top if a
  // 2-top is free, so larger tables stay available for larger parties.
  const candidateTables = await prisma.restaurantTable.findMany({
    where: { isActive: true, capacity: { gte: guests } },
    orderBy: { capacity: 'asc' },
    select: { id: true, label: true },
  })

  if (candidateTables.length === 0) {
    return { available: false, reason: 'no_tables_configured' }
  }

  const bookedTableIds = await prisma.reservation.findMany({
    where: {
      date,
      time,
      deletedAt: null,
      status: { not: 'CANCELLED' },
      tableId: { in: candidateTables.map((t) => t.id) },
    },
    select: { tableId: true },
  })
  const bookedSet = new Set(bookedTableIds.map((r) => r.tableId))

  const freeTable = candidateTables.find((t) => !bookedSet.has(t.id))

  if (!freeTable) {
    return { available: false, reason: 'fully_booked' }
  }

  return { available: true, tableId: freeTable.id, tableLabel: freeTable.label }
}

/** User-facing copy for each unavailability reason, kept out of the UI layer so it stays consistent everywhere it's surfaced. */
export function availabilityReasonMessage(reason: Exclude<AvailabilityResult, { available: true }>['reason']): string {
  switch (reason) {
    case 'closed':
      return "We're closed at that date/time. Please choose a time within our opening hours."
    case 'fully_booked':
      return 'That time is fully booked. Please try a different time or date.'
    case 'no_tables_configured':
      return "We're unable to check availability right now. Please call us to book directly."
  }
}
