import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { getAuthenticatedProfile } from '@/lib/auth/guards'
import { RESERVATION_DELETE_ROLES } from '@/lib/auth/rbac'
import { AdminReservationRowActions } from '@/components/reservation/admin-reservation-row-actions'

export const metadata: Metadata = { title: 'Reservation Details — Admin' }

export default async function AdminReservationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const profile = await getAuthenticatedProfile() // already guaranteed STAFF+ by the (admin) layout
  const canDelete = !!profile && RESERVATION_DELETE_ROLES.includes(profile.role)

  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: {
      table: { select: { label: true, capacity: true, location: true } },
      user: { select: { name: true, email: true } },
    },
  })

  if (!reservation || reservation.deletedAt) notFound()

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-white">
      <h1 className="mb-6 font-serif text-2xl">Reservation Details</h1>

      <div className="space-y-4 rounded-lg border border-neutral-800 bg-neutral-950 p-6">
        <Row label="Date / Time" value={`${new Date(reservation.date).toLocaleDateString(undefined, { timeZone: 'UTC' })} · ${reservation.time}`} />
        <Row label="Name" value={reservation.name} />
        <Row label="Email" value={reservation.email} />
        <Row label="Phone" value={reservation.phone} />
        <Row label="Guests" value={String(reservation.guests)} />
        <Row label="Table" value={reservation.table ? `${reservation.table.label} (seats ${reservation.table.capacity}, ${reservation.table.location ?? 'n/a'})` : 'Unassigned'} />
        <Row label="Special Request" value={reservation.specialRequest ?? '—'} />
        <Row label="Linked Account" value={reservation.user ? `${reservation.user.name ?? 'Unnamed'} (${reservation.user.email})` : 'Guest booking'} />
        <Row label="Created" value={new Date(reservation.createdAt).toLocaleString()} />
        {reservation.cancelledReason && <Row label="Cancellation Reason" value={reservation.cancelledReason} />}

        <div className="border-t border-neutral-800 pt-4">
          <AdminReservationRowActions reservationId={reservation.id} currentStatus={reservation.status} canDelete={canDelete} />
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-neutral-500">{label}</span>
      <span className="text-right text-neutral-200">{value}</span>
    </div>
  )
}
