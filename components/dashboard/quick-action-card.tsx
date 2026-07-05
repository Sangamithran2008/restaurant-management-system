import type { ReactNode } from 'react'
import Link from 'next/link'

// ============================================================================
// QuickActionCard
// ----------------------------------------------------------------------------
// Reusable link tile for the Admin Dashboard Home's Quick Actions row
// (Phase 7 Unit 7). Reuses existing admin routing only — every href passed
// in by app/(admin)/admin/dashboard/page.tsx points at a route that already
// exists (Reservations, Contacts, Menu, Offers, Reviews, Newsletter,
// Settings). This component does not decide *which* actions to show —
// that RBAC-aware decision lives in the page, not here.
// ============================================================================

export function QuickActionCard({
  label,
  href,
  icon,
}: {
  label: string
  href: string
  icon?: ReactNode
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-lg border border-neutral-800 bg-neutral-950 px-4 py-4 text-sm text-white transition-colors hover:border-amber-500/60 hover:text-amber-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
    >
      {icon ? <span className="text-amber-500" aria-hidden="true">{icon}</span> : null}
      <span className="font-medium">{label}</span>
    </Link>
  )
}
