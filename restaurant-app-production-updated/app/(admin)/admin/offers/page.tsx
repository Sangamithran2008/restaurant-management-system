import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { listOffersAdminAction } from '@/actions/offer.actions'
import { AdminOfferRowActions } from '@/components/offers/admin-offer-row-actions'

export const metadata: Metadata = { title: 'Offer Management — Admin' }

type SearchParams = {
  page?: string
  discountType?: string
  activeState?: string
  featured?: string
  status?: string
  search?: string
  sortBy?: string
  sortDir?: string
}

function emptyToUndefined(value?: string) {
  return value && value.trim() !== '' ? value : undefined
}

// No auth check needed here — app/(admin)/admin/layout.tsx already calls
// requireRole(STAFF_ROLES), and listOffersAdminAction itself further
// requires OFFER_MANAGE_ROLES (Super Admin/Admin/Manager) before returning
// any data — same defense-in-depth layering as the menu/reservations/
// contact-messages admin pages.
export default async function AdminOffersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams

  const discountType =
    params.discountType === 'PERCENTAGE' || params.discountType === 'FIXED'
      ? params.discountType
      : undefined
  const activeState =
    params.activeState === 'active' || params.activeState === 'inactive'
      ? params.activeState
      : undefined
  const featured =
    params.featured === 'featured' || params.featured === 'unfeatured' ? params.featured : undefined
  const status = params.status === 'deleted' ? 'deleted' : 'active'

  const { items, total, page, totalPages } = await listOffersAdminAction({
    page: params.page ? Number(params.page) : 1,
    discountType,
    activeState,
    featured,
    status,
    search: emptyToUndefined(params.search),
    sortBy:
      params.sortBy === 'title' || params.sortBy === 'discountValue' || params.sortBy === 'validFrom'
        ? params.sortBy
        : 'createdAt',
    sortDir: params.sortDir === 'asc' ? 'asc' : 'desc',
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 text-white">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl">Offer Management ({total})</h1>
        <Link
          href="/admin/offers/new"
          className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-black hover:bg-amber-400"
        >
          + New Offer
        </Link>
      </div>

      {/* GET-based filter form — no client JS needed for filtering/search, works with SSR pagination. Mirrors the admin menu filter form. */}
      <form className="mb-6 flex flex-wrap gap-3" method="get">
        <input
          name="search"
          defaultValue={params.search}
          placeholder="Search title, code, description…"
          className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm"
        />
        <select name="discountType" defaultValue={params.discountType ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">All discount types</option>
          <option value="PERCENTAGE">Percentage</option>
          <option value="FIXED">Fixed</option>
        </select>
        <select name="activeState" defaultValue={params.activeState ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">All active states</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select name="featured" defaultValue={params.featured ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">Featured &amp; not</option>
          <option value="featured">Featured</option>
          <option value="unfeatured">Not Featured</option>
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
              <th className="px-4 py-3">Offer</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount</th>
              <th className="px-4 py-3">Valid</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((offer) => (
              <tr key={offer.id} className="border-b border-neutral-900">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-md border border-neutral-800 bg-neutral-900">
                      <Image
                        src={offer.imageUrl || '/placeholder.svg'}
                        alt={offer.title}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div>{offer.title}</div>
                      {offer.tag && <div className="text-xs text-neutral-500">{offer.tag}</div>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-neutral-400">{offer.code}</td>
                <td className="px-4 py-3 tabular-nums">
                  {offer.discountType === 'PERCENTAGE'
                    ? `${offer.discountValue}%`
                    : `$${offer.discountValue.toFixed(2)}`}
                </td>
                <td className="px-4 py-3 text-xs text-neutral-400">
                  {offer.validFrom ? new Date(offer.validFrom).toLocaleDateString() : '—'}
                  {' → '}
                  {offer.validTo ? new Date(offer.validTo).toLocaleDateString() : '—'}
                </td>
                <td className="px-4 py-3 text-neutral-400">
                  {offer.deletedAt ? 'Deleted' : offer.isActive ? 'Active' : 'Inactive'}
                </td>
                <td className="px-4 py-3">
                  <AdminOfferRowActions
                    offerId={offer.id}
                    isActive={offer.isActive}
                    isFeatured={offer.isFeatured}
                    isDeleted={!!offer.deletedAt}
                  />
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No offers match these filters.</td>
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
