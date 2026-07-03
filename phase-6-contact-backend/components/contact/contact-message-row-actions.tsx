'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import type { ContactMessageStatus } from '@prisma/client'
import { updateContactStatusAction, deleteContactMessageAction } from '@/actions/contact.actions'

const STATUS_OPTIONS: ContactMessageStatus[] = ['NEW', 'READ', 'REPLIED', 'ARCHIVED']

export function ContactMessageRowActions({
  messageId,
  currentStatus,
}: {
  messageId: string
  currentStatus: ContactMessageStatus
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleStatusChange = (status: ContactMessageStatus) => {
    setError(null)
    startTransition(async () => {
      const result = await updateContactStatusAction(messageId, status)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  const handleDelete = () => {
    if (!confirm('Delete this message? This cannot be undone.')) return
    setError(null)
    startTransition(async () => {
      const result = await deleteContactMessageAction(messageId)
      if (!result.success) setError(result.error)
      else router.refresh()
    })
  }

  return (
    <div className="flex items-center gap-2">
      <select
        value={currentStatus}
        disabled={isPending}
        onChange={(e) => handleStatusChange(e.target.value as ContactMessageStatus)}
        className="rounded-md border border-neutral-700 bg-neutral-900 px-2 py-1 text-sm text-white disabled:opacity-60"
      >
        {STATUS_OPTIONS.map((status) => (
          <option key={status} value={status}>{status}</option>
        ))}
      </select>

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
