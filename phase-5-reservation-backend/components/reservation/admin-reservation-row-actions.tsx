'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { ReservationStatus } from '@prisma/client'
import { updateReservationStatusAction, deleteReservationAction } from '@/actions/reservation.actions'

const STATUS_OPTIONS: ReservationStatus[] = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED']

export function AdminReservationRowActions({
  reservationId,
  currentStatus,
  canDelete,
}: {
  reservationId: string
  currentStatus: ReservationStatus
  canDelete: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleStatusChange = (status: ReservationStatus) => {
    setError(null)
    startTransition(async () => {
      const result = await updateReservationStatusAction(reservationId, status)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  const handleDelete = () => {
    if (!confirm('Permanently delete this reservation? This cannot be undone.')) return
    setError(null)
    startTransition(async () => {
      const result = await deleteReservationAction(reservationId)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={currentStatus}
        disabled={isPending}
        onChange={(e) => handleStatusChange(e.target.value as ReservationStatus)}
        className="rounded-md border border-neutral-700 bg-neutral-900 px-2 py-1 text-sm text-white disabled:opacity-60"
      >
        {STATUS_OPTIONS.map((status) => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>

      {canDelete && (
        <button
          type="button"
          onClick={handleDelete}
          disabled={isPending}
          className="rounded-md border border-neutral-700 px-2.5 py-1 text-sm text-red-400 hover:border-red-800 disabled:opacity-60"
        >
          Delete
        </button>
      )}

      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
}
