import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { listMenuItemsAdminAction } from '@/actions/menu.actions'
import { getMenuCategoriesForAdmin } from '@/lib/menu/queries'
import { AdminMenuRowActions } from '@/components/menu/admin-menu-row-actions'

export const metadata: Metadata = { title: 'Menu Management — Admin' }

type SearchParams = {
  page?: string
  categoryId?: string
  availability?: string
  status?: string
  search?: string
  sortBy?: string
  sortDir?: string
}

function emptyToUndefined(value?: string) {
  return value && value.trim() !== '' ? value : undefined
}

// No auth check needed here — app/(admin)/admin/layout.tsx already calls
// requireRole(STAFF_ROLES), and listMenuItemsAdminAction itself further
// requires MENU_MANAGE_ROLES (Super Admin/Admin/Manager) before returning
// any data — same defense-in-depth layering as the reservations and
// contact-messages admin pages.
export default async function AdminMenuPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams

  const availability = params.availability === 'available' || params.availability === 'unavailable'
    ? params.availability
    : undefined
  const status = params.status === 'deleted' ? 'deleted' : 'active'

  const [{ items, total, page, totalPages }, categories] = await Promise.all([
    listMenuItemsAdminAction({
      page: params.page ? Number(params.page) : 1,
      categoryId: emptyToUndefined(params.categoryId),
      availability,
      status,
      search: emptyToUndefined(params.search),
      sortBy: params.sortBy === 'name' || params.sortBy === 'price' || params.sortBy === 'createdAt' ? params.sortBy : 'sortOrder',
      sortDir: params.sortDir === 'desc' ? 'desc' : 'asc',
    }),
    getMenuCategoriesForAdmin(),
  ])

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 text-white">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl">Menu Management ({total})</h1>
        <Link
          href="/admin/menu/new"
          className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-black hover:bg-amber-400"
        >
          + New Menu Item
        </Link>
      </div>

      {/* GET-based filter form — no client JS needed for filtering/search, works with SSR pagination. Mirrors the reservations/contact-messages admin filter forms. */}
      <form className="mb-6 flex flex-wrap gap-3" method="get">
        <input
          name="search"
          defaultValue={params.search}
          placeholder="Search name, slug, description…"
          className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm"
        />
        <select name="categoryId" defaultValue={params.categoryId ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        <select name="availability" defaultValue={params.availability ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">All availability</option>
          <option value="available">Available</option>
          <option value="unavailable">Unavailable</option>
        </select>
        <select name="status" defaultValue={status} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="active">Active</option>
          <option value="deleted">Deleted</option>
        </select>
        <button type="submit" className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-black hover:bg-amber-400">
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-neutral-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-800 bg-neutral-950 text-neutral-400">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Veg</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-neutral-900">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-md border border-neutral-800 bg-neutral-900">
                      <Image
                        src={item.imageUrl || '/placeholder.svg'}
                        alt={item.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div>{item.name}</div>
                      <div className="text-xs text-neutral-500">{item.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-neutral-400">{item.category.name}</td>
                <td className="px-4 py-3 tabular-nums">${item.price.toFixed(2)}</td>
                <td className="px-4 py-3">{item.isVeg ? 'Veg' : 'Non-Veg'}</td>
                <td className="px-4 py-3 text-neutral-400">{item.deletedAt ? 'Deleted' : item.isAvailable ? 'Available' : 'Unavailable'}</td>
                <td className="px-4 py-3">
                  <AdminMenuRowActions itemId={item.id} isAvailable={item.isAvailable} isDeleted={!!item.deletedAt} />
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No menu items match these filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex gap-2 text-sm">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={{ query: { ...params, page: String(p) } }}
              className={`rounded-md px-3 py-1 ${p === page ? 'bg-amber-500 text-black' : 'border border-neutral-700 text-neutral-300'}`}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
