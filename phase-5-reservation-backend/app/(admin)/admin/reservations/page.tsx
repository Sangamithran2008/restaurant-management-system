import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReservationStatus } from '@prisma/client'
import { listReservationsAction } from '@/actions/reservation.actions'
import { getAuthenticatedProfile } from '@/lib/auth/guards'
import { RESERVATION_DELETE_ROLES } from '@/lib/auth/rbac'
import { AdminReservationRowActions } from '@/components/reservation/admin-reservation-row-actions'

export const metadata: Metadata = { title: 'Reservations — Admin' }

type SearchParams = {
  page?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  search?: string
  sortBy?: string
  sortDir?: string
}

const VALID_STATUSES: ReservationStatus[] = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']

function emptyToUndefined(value?: string) {
  return value && value.trim() !== '' ? value : undefined
}

// No auth check needed here — app/(admin)/admin/layout.tsx already calls
// requireRole(STAFF_ROLES). Delete is further restricted to
// RESERVATION_DELETE_ROLES below (Admin/Manager/Super Admin — not plain
// Staff, per the Phase 5 spec).
export default async function AdminReservationsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const profile = await getAuthenticatedProfile()
  const canDelete = !!profile && RESERVATION_DELETE_ROLES.includes(profile.role)

  const statusParam = emptyToUndefined(params.status)
  const validatedStatus = statusParam && VALID_STATUSES.includes(statusParam as ReservationStatus)
    ? (statusParam as ReservationStatus)
    : undefined

  const { reservations, total, page, totalPages } = await listReservationsAction({
    page: params.page ? Number(params.page) : 1,
    status: validatedStatus,
    dateFrom: emptyToUndefined(params.dateFrom),
    dateTo: emptyToUndefined(params.dateTo),
    search: emptyToUndefined(params.search),
    sortBy: params.sortBy === 'createdAt' || params.sortBy === 'status' ? params.sortBy : 'date',
    sortDir: params.sortDir === 'desc' ? 'desc' : 'asc',
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 text-white">
      <h1 className="mb-6 font-serif text-2xl">Reservations ({total})</h1>

      {/* GET-based filter form — no client JS needed for filtering/search, works with SSR pagination */}
      <form className="mb-6 flex flex-wrap gap-3" method="get">
        <input
          name="search"
          defaultValue={params.search}
          placeholder="Search name, email, phone…"
          className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm"
        />
        <select name="status" defaultValue={params.status ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <input type="date" name="dateFrom" defaultValue={params.dateFrom} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm" />
        <input type="date" name="dateTo" defaultValue={params.dateTo} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-black hover:bg-amber-400">
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-neutral-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-800 bg-neutral-950 text-neutral-400">
            <tr>
              <th className="px-4 py-3">Date / Time</th>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Guests</th>
              <th className="px-4 py-3">Table</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r.id} className="border-b border-neutral-900">
                <td className="px-4 py-3">
                  <Link href={`/admin/reservations/${r.id}`} className="hover:text-amber-500">
                    {new Date(r.date).toLocaleDateString(undefined, { timeZone: 'UTC' })} · {r.time}
                  </Link>
                </td>
                <td className="px-4 py-3">{r.name}</td>
                <td className="px-4 py-3 text-neutral-400">{r.email}<br />{r.phone}</td>
                <td className="px-4 py-3">{r.guests}</td>
                <td className="px-4 py-3">{r.table?.label ?? '—'}</td>
                <td className="px-4 py-3">
                  <AdminReservationRowActions reservationId={r.id} currentStatus={r.status} canDelete={canDelete} />
                </td>
              </tr>
            ))}
            {reservations.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No reservations match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex gap-2 text-sm">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={{ query: { ...params, page: String(p) } }}
              className={`rounded-md px-3 py-1 ${p === page ? 'bg-amber-500 text-black' : 'border border-neutral-700 text-neutral-300'}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
