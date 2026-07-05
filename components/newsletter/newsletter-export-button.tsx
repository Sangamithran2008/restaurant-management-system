'use client'

import { useState, useTransition } from 'react'
import { exportNewsletterSubscribersCsvAction } from '@/actions/newsletter.actions'
import type { ListNewsletterSubscribersQuery } from '@/lib/validations/newsletter.schema'

// Exports the current filtered view as a CSV file. The server action
// returns a CSV string (this project has no Route Handler for file
// downloads outside the Supabase auth callback); this component turns
// that string into a Blob and triggers the browser's native download,
// so no new server infrastructure is introduced for a single export
// button.
export function NewsletterExportButton({
  query,
}: {
  query: Partial<ListNewsletterSubscribersQuery>
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const handleExport = () => {
    setError(null)
    startTransition(async () => {
      const result = await exportNewsletterSubscribersCsvAction(query)
      if (!result.success) {
        setError(result.error)
        return
      }

      const blob = new Blob([result.data.csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      const timestamp = new Date().toISOString().slice(0, 10)
      link.href = url
      link.download = `newsletter-subscribers-${timestamp}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    })
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleExport}
        disabled={isPending}
        className="rounded-md border border-neutral-700 px-4 py-2 text-sm text-neutral-200 hover:border-amber-500 hover:text-amber-400 disabled:opacity-60"
      >
        {isPending ? 'Exporting…' : 'Export CSV'}
      </button>
      {error && <span className="text-xs text-red-400">{error}</span>}
    </div>
  )
}
