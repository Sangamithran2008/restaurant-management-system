import type { ReactNode } from 'react'
import Link from 'next/link'

// ============================================================================
// DashboardSection
// ----------------------------------------------------------------------------
// Reusable "card with a heading and a 'View all' link" wrapper used by every
// Recent-* section on the Admin Dashboard Home (Phase 7 Unit 7). Mirrors the
// h1/font-serif + border-neutral-800 shell already used by every /admin/*
// list page, so a Recent Reservations section on the dashboard looks like a
// preview of the real /admin/reservations page, not a different design
// system.
// ============================================================================

export function DashboardSection({
  title,
  viewAllHref,
  children,
}: {
  title: string
  viewAllHref?: string
  children: ReactNode
}) {
  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-950">
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-4">
        <h2 className="font-serif text-lg text-white">{title}</h2>
        {viewAllHref ? (
          <Link href={viewAllHref} className="text-sm text-amber-500 hover:text-amber-400">
            View all →
          </Link>
        ) : null}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}
