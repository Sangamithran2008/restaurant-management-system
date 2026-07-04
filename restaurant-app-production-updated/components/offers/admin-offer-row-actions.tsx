'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  toggleOfferActiveAction,
  toggleOfferFeaturedAction,
  deleteOfferAction,
  restoreOfferAction,
} from '@/actions/offer.actions'

// Mirrors components/menu/admin-menu-row-actions.tsx: local isPending +
// error state, router.refresh() after a successful mutation so the
// Server Component list page re-fetches without a full navigation.
export function AdminOfferRowActions({
  offerId,
  isActive,
  isFeatured,
  isDeleted,
}: {
  offerId: string
  isActive: boolean
  isFeatured: boolean
  isDeleted: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleToggleActive = () => {
    setError(null)
    startTransition(async () => {
      const result = await toggleOfferActiveAction(offerId)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  const handleToggleFeatured = () => {
    setError(null)
    startTransition(async () => {
      const result = await toggleOfferFeaturedAction(offerId)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  const handleDelete = () => {
    if (!confirm('Delete this offer? It can be restored later from the Deleted filter.')) return
    setError(null)
    startTransition(async () => {
      const result = await deleteOfferAction(offerId)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  const handleRestore = () => {
    setError(null)
    startTransition(async () => {
      const result = await restoreOfferAction(offerId)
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
            onClick={handleToggleActive}
            disabled={isPending}
            className={`rounded-md border px-2.5 py-1 text-xs disabled:opacity-60 ${
              isActive
                ? 'border-emerald-800 text-emerald-400 hover:border-emerald-600'
                : 'border-neutral-700 text-neutral-400 hover:border-neutral-500'
            }`}
          >
            {isActive ? 'Active' : 'Inactive'}
          </button>

          <button
            type="button"
            onClick={handleToggleFeatured}
            disabled={isPending}
            className={`rounded-md border px-2.5 py-1 text-xs disabled:opacity-60 ${
              isFeatured
                ? 'border-amber-700 text-amber-400 hover:border-amber-500'
                : 'border-neutral-700 text-neutral-400 hover:border-neutral-500'
            }`}
          >
            {isFeatured ? 'Featured' : 'Not Featured'}
          </button>

          <Link
            href={`/admin/offers/${offerId}/edit`}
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
