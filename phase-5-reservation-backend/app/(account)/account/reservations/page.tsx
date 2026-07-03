import type { Metadata } from 'next'
import { listMyReservationsAction } from '@/actions/reservation.actions'
import { isWithinCancellationWindow } from '@/lib/reservation/hours'
import { MyReservationsList } from '@/components/reservation/my-reservations-list'

export const metadata: Metadata = { title: 'My Reservations' }

// No auth check needed here — this page lives under app/(account)/account/,
// whose layout.tsx already calls requireUser() (Phase 4). Adding a second
// check here would be redundant, not safer.
export default async function MyReservationsPage() {
  const reservations = await listMyReservationsAction()

  // Cutoff eligibility is computed here (server) rather than in the client
  // component, since lib/reservation/hours.ts is `server-only` — the
  // Server Action itself is still the real enforcement either way, this
  // just lets the button disable/hide itself instead of round-tripping to
  // find out it's too late.
  const withEligibility = reservations.map((r) => ({
    ...r,
    canCancel: isWithinCancellationWindow(r.date, r.time),
  }))

  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-8 font-serif text-2xl text-white">My Reservations</h1>
      <MyReservationsList reservations={withEligibility} />
    </div>
  )
}
