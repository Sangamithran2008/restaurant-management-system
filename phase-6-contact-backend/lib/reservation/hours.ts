import 'server-only'

// ============================================================================
// Opening Hours Helpers
// ----------------------------------------------------------------------------
// Reads Settings.openingHours (Json, shape: [{ day: string, time: string }])
// per the field comment in prisma/schema.prisma. `day` is a full weekday
// name ("Monday"..."Sunday") and `time` is a range like "11:00 AM - 10:00 PM",
// or the literal string "Closed" for a day the restaurant is shut.
//
// Reservation `time` is stored as a display string like "7:30 PM" (per the
// existing schema comment: "matches the existing UI's fixed time-slot
// list"). Rather than hardcode a slot list here — which risks drifting from
// whatever list the actual Reservation UI renders — this module validates
// any "H:MM AM/PM" string against the parsed opening-hours range, with a
// last-seating cutoff, and separately exposes generateTimeSlots() so a slot
// <select> can be built dynamically if/when the UI wires up to this data.
// ============================================================================

const WEEKDAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
] as const

type OpeningHoursEntry = { day: string; time: string }

const TIME_RE = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i

/** "7:30 PM" -> 1170 (minutes since midnight). Returns null if malformed. */
export function timeStringToMinutes(time: string): number | null {
  const match = time.trim().match(TIME_RE)
  if (!match) return null
  let hours = parseInt(match[1], 10)
  const minutes = parseInt(match[2], 10)
  const period = match[3].toUpperCase()
  if (hours < 1 || hours > 12 || minutes < 0 || minutes > 59) return null
  if (period === 'AM') hours = hours === 12 ? 0 : hours
  else hours = hours === 12 ? 12 : hours + 12
  return hours * 60 + minutes
}

function minutesToTimeString(totalMinutes: number): string {
  const hours24 = Math.floor(totalMinutes / 60) % 24
  const minutes = totalMinutes % 60
  const period = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12
  return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`
}

/** Parses "11:00 AM - 10:00 PM" -> { open: 660, close: 1320 }. Null if "Closed" or malformed. */
function parseRange(rangeText: string): { open: number; close: number } | null {
  if (!rangeText || rangeText.trim().toLowerCase() === 'closed') return null
  const [openText, closeText] = rangeText.split('-').map((s) => s.trim())
  if (!openText || !closeText) return null
  const open = timeStringToMinutes(openText)
  const close = timeStringToMinutes(closeText)
  if (open === null || close === null) return null
  return { open, close }
}

/** Looks up the opening range for the weekday of `date` from Settings.openingHours. */
export function getOpeningRangeForDate(
  openingHours: unknown,
  date: Date,
): { open: number; close: number } | null {
  if (!Array.isArray(openingHours)) return null
  const weekday = WEEKDAYS[date.getUTCDay()]
  const entry = (openingHours as OpeningHoursEntry[]).find(
    (e) => e?.day?.toLowerCase() === weekday.toLowerCase(),
  )
  if (!entry) return null
  return parseRange(entry.time)
}

const LAST_SEATING_BUFFER_MINUTES = 60 // no new reservations within 1 hour of closing

/**
 * True if `time` ("7:30 PM") falls within the restaurant's opening hours
 * for `date`, respecting a last-seating buffer before close.
 */
export function isWithinOpeningHours(
  openingHours: unknown,
  date: Date,
  time: string,
): boolean {
  const range = getOpeningRangeForDate(openingHours, date)
  if (!range) return false // closed that day, or hours not configured

  const requested = timeStringToMinutes(time)
  if (requested === null) return false

  return requested >= range.open && requested <= range.close - LAST_SEATING_BUFFER_MINUTES
}

/** Generates "7:00 PM", "7:30 PM", ... slots for a date, for a dynamic slot picker. */
export function generateTimeSlots(
  openingHours: unknown,
  date: Date,
  intervalMinutes = 30,
): string[] {
  const range = getOpeningRangeForDate(openingHours, date)
  if (!range) return []

  const slots: string[] = []
  const lastSlot = range.close - LAST_SEATING_BUFFER_MINUTES
  for (let t = range.open; t <= lastSlot; t += intervalMinutes) {
    slots.push(minutesToTimeString(t))
  }
  return slots
}

/** Combines a `@db.Date` date with a "7:30 PM" slot into one real Date/time, for cutoff comparisons. */
export function combineDateAndTime(date: Date, time: string): Date | null {
  const minutes = timeStringToMinutes(time)
  if (minutes === null) return null
  const combined = new Date(date)
  combined.setUTCHours(Math.floor(minutes / 60), minutes % 60, 0, 0)
  return combined
}

/// A customer may self-cancel up to this many hours before the reservation
/// time. Inside this window, cancellation must go through staff (phone/
/// admin panel) — protects against last-minute no-show gaming and matches
/// typical restaurant cancellation policies. Guest cancellation (id+email
/// proof, no account) uses the same cutoff.
export const CUSTOMER_CANCELLATION_CUTOFF_HOURS = 2

/** True if there's still enough lead time for a customer/guest to self-cancel. */
export function isWithinCancellationWindow(date: Date, time: string): boolean {
  const slotDateTime = combineDateAndTime(date, time)
  if (!slotDateTime) return false
  const cutoffMs = CUSTOMER_CANCELLATION_CUTOFF_HOURS * 60 * 60 * 1000
  return slotDateTime.getTime() - Date.now() >= cutoffMs
}
