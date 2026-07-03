import type { ReactNode } from 'react'
import { requireRole } from '@/lib/auth/guards'
import { STAFF_ROLES } from '@/lib/auth/rbac'

// Everything under /admin/* requires STAFF or above. Individual admin
// pages that need a tighter check (e.g. Settings should be ADMIN/
// SUPER_ADMIN only) call requireRole(ADMIN_ROLES) again in that specific
// page — requireRole is cheap (cached per-request) and layering checks
// this way keeps each page's real requirement visible at that page,
// instead of relying on a reader to trace it back to this shared layout.
export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireRole(STAFF_ROLES)
  return <div className="min-h-screen bg-black">{children}</div>
}
