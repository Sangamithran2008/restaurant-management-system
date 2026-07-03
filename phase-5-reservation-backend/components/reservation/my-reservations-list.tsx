'use client'

import { useState, useTransition } from 'react'
import { cancelMyReservationAction } from '@/actions/reservation.actions'
import type { Reservation, RestaurantTable } from '@prisma/client'

type ReservationWithTable = Reservation & {
  table: Pick<RestaurantTable, 'label'> | null
  canCancel: boolean
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: 'bg-amber-950/40 text-amber-300 border-amber-900/50',
  CONFIRMED: 'bg-emerald-950/40 text-emerald-300 border-emerald-900/50',
  COMPLETED: 'bg-neutral-800 text-neutral-400 border-neutral-700',
  CANCELLED: 'bg-red-950/40 text-red-300 border-red-900/50',
}

const CANCELLABLE = new Set(['PENDING', 'CONFIRMED'])

export function MyReservationsList({ reservations }: { reservations: ReservationWithTable[] }) {
  const [items, setItems] = useState(reservations)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleCancel = (id: string) => {
    setError(null)
    setPendingId(id)
    startTransition(async () => {
      const result = await cancelMyReservationAction(id)
      if (result.success) {
        setItems((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'CANCELLED' } : r)))
      } else {
        setError(result.error)
      }
      setPendingId(null)
    })
  }

  if (items.length === 0) {
    return <p className="text-neutral-400">You don&apos;t have any reservations yet.</p>
  }

  return (
    <div className="space-y-4">
      {error && (
        <div role="alert" className="rounded-md border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {items.map((reservation) => (
        <div key={reservation.id} className="flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-950 p-5">
          <div>
            <div className="flex items-center gap-3">
              <span className="font-medium text-white">
                {new Date(reservation.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })} · {reservation.time}
              </span>
              <span className={`rounded-full border px-2.5 py-0.5 text-xs ${STATUS_STYLES[reservation.status]}`}>
                {reservation.status}
              </span>
            </div>
            <p className="mt-1 text-sm text-neutral-500">
              {reservation.guests} guests{reservation.table ? ` · Table ${reservation.table.label}` : ''}
            </p>
            {reservation.specialRequest && (
              <p className="mt-1 text-sm text-neutral-600">&ldquo;{reservation.specialRequest}&rdquo;</p>
            )}
          </div>

          {CANCELLABLE.has(reservation.status) && (
            reservation.canCancel ? (
              <button
                type="button"
                onClick={() => handleCancel(reservation.id)}
                disabled={isPending && pendingId === reservation.id}
                className="rounded-md border border-neutral-700 px-3.5 py-1.5 text-sm text-neutral-300 hover:border-red-800 hover:text-red-400 disabled:opacity-60"
              >
                {isPending && pendingId === reservation.id ? 'Cancelling…' : 'Cancel'}
              </button>
            ) : (
              <span className="text-xs text-neutral-600">Call us to cancel — too close to reservation time</span>
            )
          )}
        </div>
      ))}
    </div>
  )
}
