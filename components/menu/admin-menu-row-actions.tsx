'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  toggleMenuItemAvailabilityAction,
  deleteMenuItemAction,
  restoreMenuItemAction,
} from '@/actions/menu.actions'

// Mirrors components/reservation/admin-reservation-row-actions.tsx and
// components/contact/contact-message-row-actions.tsx: local isPending +
// error state, router.refresh() after a successful mutation so the
// Server Component list page re-fetches without a full navigation.
export function AdminMenuRowActions({
  itemId,
  isAvailable,
  isDeleted,
}: {
  itemId: string
  isAvailable: boolean
  isDeleted: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleToggleAvailability = () => {
    setError(null)
    startTransition(async () => {
      const result = await toggleMenuItemAvailabilityAction(itemId)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  const handleDelete = () => {
    if (!confirm('Delete this menu item? It can be restored later from the Deleted filter.')) return
    setError(null)
    startTransition(async () => {
      const result = await deleteMenuItemAction(itemId)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  const handleRestore = () => {
    setError(null)
    startTransition(async () => {
      const result = await restoreMenuItemAction(itemId)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!isDeleted && (
        <>
          <button
            type="button"
            onClick={handleToggleAvailability}
            disabled={isPending}
            className={`rounded-md border px-2.5 py-1 text-xs disabled:opacity-60 ${
              isAvailable
                ? 'border-emerald-800 text-emerald-400 hover:border-emerald-600'
                : 'border-neutral-700 text-neutral-400 hover:border-neutral-500'
            }`}
          >
            {isAvailable ? 'Available' : 'Unavailable'}
          </button>

          <Link
            href={`/admin/menu/${itemId}/edit`}
            className="rounded-md border border-neutral-700 px-2.5 py-1 text-xs text-neutral-300 hover:border-amber-500 hover:text-amber-500"
          >
            Edit
          </Link>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="rounded-md border border-neutral-700 px-2.5 py-1 text-xs text-red-400 hover:border-red-800 disabled:opacity-60"
          >
            Delete
          </button>
        </>
      )}

      {isDeleted && (
        <button
          type="button"
          onClick={handleRestore}
          disabled={isPending}
          className="rounded-md border border-neutral-700 px-2.5 py-1 text-xs text-amber-500 hover:border-amber-500 disabled:opacity-60"
        >
          Restore
        </button>
      )}

      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
}
