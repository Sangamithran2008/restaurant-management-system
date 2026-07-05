'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteNewsletterSubscriberAction } from '@/actions/newsletter.actions'

export function NewsletterRowActions({ subscriberId }: { subscriberId: string }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleDelete = () => {
    if (!confirm('Delete this subscriber? This cannot be undone.')) return
    setError(null)
    startTransition(async () => {
      const result = await deleteNewsletterSubscriberAction(subscriberId)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleDelete}
        disabled={isPending}
        className="rounded-md border border-neutral-700 px-2.5 py-1 text-sm text-red-400 hover:border-red-800 disabled:opacity-60"
      >
        Delete
      </button>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
}
