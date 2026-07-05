import type { Metadata } from 'next'
import Link from 'next/link'
import { listNewsletterSubscribersAdminAction } from '@/actions/newsletter.actions'
import { requireRole } from '@/lib/auth/guards'
import { NEWSLETTER_MANAGE_ROLES } from '@/lib/auth/rbac'
import { NewsletterRowActions } from '@/components/newsletter/newsletter-row-actions'
import { NewsletterExportButton } from '@/components/newsletter/newsletter-export-button'

export const metadata: Metadata = { title: 'Newsletter — Admin' }

type SearchParams = {
  page?: string
  status?: string
  search?: string
  sortBy?: string
  sortDir?: string
}

function emptyToUndefined(value?: string) {
  return value && value.trim() !== '' ? value : undefined
}

// This route is under app/(admin)/admin/, whose layout already requires
// STAFF+ — but newsletter subscriber data is Admin/Manager/Super Admin
// only (plain Staff excluded), so this page adds its own tighter
// requireRole call, same pattern as contact-messages/offers/reviews.
export default async function NewsletterAdminPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requireRole(NEWSLETTER_MANAGE_ROLES)
  const params = await searchParams

  const statusParam = emptyToUndefined(params.status)
  const status = statusParam === 'active' || statusParam === 'inactive' ? statusParam : undefined
  const sortBy = params.sortBy === 'email' ? 'email' : 'subscribedAt'
  const sortDir = params.sortDir === 'asc' ? 'asc' : 'desc'
  const search = emptyToUndefined(params.search)

  const query = {
    page: params.page ? Number(params.page) : 1,
    status,
    search,
    sortBy,
    sortDir,
  } as const

  const { items, total, page, totalPages } = await listNewsletterSubscribersAdminAction(query)

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 text-white">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-2xl">Newsletter Subscribers ({total})</h1>
        <NewsletterExportButton query={query} />
      </div>

      {/* GET-based filter form — no client JS needed for filtering/search, works with SSR pagination. Mirrors the admin offers/contact-messages filter form. */}
      <form className="mb-6 flex flex-wrap gap-3" method="get">
        <input
          name="search"
          defaultValue={search}
          placeholder="Search email…"
          className="w-72 rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm"
        />
        <select name="status" defaultValue={status ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <select name="sortBy" defaultValue={sortBy} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="subscribedAt">Sort by date</option>
          <option value="email">Sort by email</option>
        </select>
        <select name="sortDir" defaultValue={sortDir} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
        <button type="submit" className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-black hover:bg-amber-400">
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-neutral-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-800 bg-neutral-950 text-neutral-400">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Subscribed</th>
              <th className="px-4 py-3">Unsubscribed</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((subscriber) => (
              <tr key={subscriber.id} className="border-b border-neutral-900">
                <td className="px-4 py-3">{subscriber.email}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-xs ${
                      subscriber.isActive
                        ? 'border-emerald-900/50 bg-emerald-950/40 text-emerald-300'
                        : 'border-neutral-800 bg-neutral-900 text-neutral-500'
                    }`}
                  >
                    {subscriber.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-neutral-400">
                  {new Date(subscriber.subscribedAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-neutral-400">
                  {subscriber.unsubscribedAt ? new Date(subscriber.unsubscribedAt).toLocaleDateString() : '—'}
                </td>
                <td className="px-4 py-3">
                  <NewsletterRowActions subscriberId={subscriber.id} />
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">
                  No subscribers match these filters.
                </td>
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
