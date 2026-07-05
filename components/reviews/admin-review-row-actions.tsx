'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  approveReviewAction,
  rejectReviewAction,
  restoreReviewAction,
  toggleReviewFeaturedAction,
} from '@/actions/review.actions'

// Mirrors components/offers/admin-offer-row-actions.tsx: local isPending +
// error state, router.refresh() after a successful mutation so the Server
// Component list page re-fetches without a full navigation.
export function AdminReviewRowActions({
  reviewId,
  isApproved,
  isFeatured,
  isRejected,
}: {
  reviewId: string
  isApproved: boolean
  isFeatured: boolean
  isRejected: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const run = (action: () => Promise<{ success: boolean; error?: string }>) => {
    setError(null)
    startTransition(async () => {
      const result = await action()
      if (!result.success) setError(result.error ?? 'Something went wrong.')
      else router.refresh()
    })
  }

  const handleApprove = () => run(() => approveReviewAction(reviewId))
  const handleToggleFeatured = () => run(() => toggleReviewFeaturedAction(reviewId))
  const handleRestore = () => run(() => restoreReviewAction(reviewId))

  const handleReject = () => {
    if (!confirm('Reject this review? It will be hidden from the public site and can be restored later.')) return
    run(() => rejectReviewAction(reviewId))
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!isRejected && (
        <>
          {!isApproved && (
            <button
              type="button"
              onClick={handleApprove}
              disabled={isPending}
              className="rounded-md border border-emerald-800 px-2.5 py-1 text-xs text-emerald-400 hover:border-emerald-600 disabled:opacity-60"
            >
              Approve
            </button>
          )}

          {isApproved && (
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
          )}

          <button
            type="button"
            onClick={handleReject}
            disabled={isPending}
            className="rounded-md border border-neutral-700 px-2.5 py-1 text-xs text-red-400 hover:border-red-800 disabled:opacity-60"
          >
            Reject
          </button>
        </>
      )}

      {isRejected && (
        <button
          type="button"
          onClick={handleRestore}
          disabled={isPending}
          className="rounded-md border border-neutral-700 px-2.5 py-1 text-xs text-amber-500 hover:border-amber-500 disabled:opacity-60"
        >
          Restore to Pending
        </button>
      )}

      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
}
