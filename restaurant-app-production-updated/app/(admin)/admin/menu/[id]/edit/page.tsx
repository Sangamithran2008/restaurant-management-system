import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { requireRole } from '@/lib/auth/guards'
import { MENU_MANAGE_ROLES } from '@/lib/auth/rbac'
import { getMenuItemAdminAction } from '@/actions/menu.actions'
import { getMenuCategoriesForAdmin } from '@/lib/menu/queries'
import { AdminMenuEditForm } from '@/components/menu/admin-menu-edit-form'

export const metadata: Metadata = { title: 'Edit Menu Item — Admin' }

// Tighter than the (admin) layout's STAFF+ check — see the note on
// app/(admin)/admin/menu/new/page.tsx.
export default async function EditMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole(MENU_MANAGE_ROLES)
  const { id } = await params

  const [item, categories] = await Promise.all([
    getMenuItemAdminAction(id),
    getMenuCategoriesForAdmin(),
  ])
  if (!item) notFound()

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-white">
      <h1 className="mb-6 font-serif text-2xl">Edit Menu Item</h1>
      <AdminMenuEditForm item={item} categories={categories} />
    </div>
  )
}
