import type { Metadata } from 'next'
import { requireRole } from '@/lib/auth/guards'
import { MENU_MANAGE_ROLES } from '@/lib/auth/rbac'
import { getMenuCategoriesForAdmin } from '@/lib/menu/queries'
import { AdminMenuCreateForm } from '@/components/menu/admin-menu-create-form'

export const metadata: Metadata = { title: 'New Menu Item — Admin' }

// Tighter than the (admin) layout's STAFF+ check: menu writes are
// MENU_MANAGE_ROLES only (Super Admin/Admin/Manager) — same pattern as
// app/(admin)/admin/settings/page.tsx tightening to ADMIN_ROLES.
export default async function NewMenuItemPage() {
  await requireRole(MENU_MANAGE_ROLES)
  const categories = await getMenuCategoriesForAdmin()

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-white">
      <h1 className="mb-6 font-serif text-2xl">New Menu Item</h1>
      <AdminMenuCreateForm categories={categories} />
    </div>
  )
}
