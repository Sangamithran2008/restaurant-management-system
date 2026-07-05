import { requireRole } from '@/lib/auth/guards'
import { ADMIN_ROLES } from '@/lib/auth/rbac'

// Tighter than the /admin layout's STAFF-and-above check: Settings is
// ADMIN/SUPER_ADMIN only, so MANAGER and STAFF get bounced to
// /unauthorized here even though they cleared the outer layout.
export default async function AdminSettingsPage() {
  const profile = await requireRole(ADMIN_ROLES)

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-white">
      <h1 className="font-serif text-2xl">Settings</h1>
      <p className="mt-2 text-neutral-400">Signed in as {profile.email} ({profile.role})</p>
    </div>
  )
}
