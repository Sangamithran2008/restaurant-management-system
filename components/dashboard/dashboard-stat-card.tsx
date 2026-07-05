import type { ReactNode } from 'react'
import Link from 'next/link'

// ============================================================================
// DashboardStatCard
// ----------------------------------------------------------------------------
// Reusable stat tile for the Admin Dashboard Home (Phase 7 Unit 7). Follows
// the same dark admin surface used by every existing /admin/* page
// (border-neutral-800 / bg-neutral-950, font-serif for the numeric value,
// amber-500 as the sole accent) rather than introducing a new palette or
// card style. Purely presentational — all data comes from
// lib/dashboard/queries.ts.
// ============================================================================

export function DashboardStatCard({
  label,
  value,
  href,
  icon,
}: {
  label: string
  value: number | string
  href?: string
  icon?: ReactNode
}) {
  const content = (
    <div className="flex h-full flex-col justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-950 p-5 transition-colors hover:border-neutral-700">
      <div className="flex items-center justify-between">
        <span className="text-sm text-neutral-400">{label}</span>
        {icon ? <span className="text-neutral-600" aria-hidden="true">{icon}</span> : null}
      </div>
      <p className="font-serif text-3xl text-white">{value}</p>
    </div>
  )

  if (!href) return content

  return (
    <Link href={href} className="block h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg">
      {content}
    </Link>
  )
}
