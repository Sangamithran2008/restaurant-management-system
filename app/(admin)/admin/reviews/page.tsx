import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { listReviewsAdminAction } from '@/actions/review.actions'
import { AdminReviewRowActions } from '@/components/reviews/admin-review-row-actions'
import { StarRating } from '@/components/star-rating'

export const metadata: Metadata = { title: 'Review Moderation — Admin' }

type SearchParams = {
  page?: string
  status?: string
  featured?: string
  rating?: string
  search?: string
  sortBy?: string
  sortDir?: string
}

function emptyToUndefined(value?: string) {
  return value && value.trim() !== '' ? value : undefined
}

// No auth check needed here — app/(admin)/admin/layout.tsx already calls
// requireRole(STAFF_ROLES), and listReviewsAdminAction itself further
// requires REVIEW_MODERATE_ROLES (Super Admin/Admin/Manager) before
// returning any data — same defense-in-depth layering as the menu/offers/
// contact-messages admin pages.
export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams

  const status =
    params.status === 'approved' || params.status === 'rejected' ? params.status : 'pending'
  const featured =
    params.featured === 'featured' || params.featured === 'unfeatured' ? params.featured : undefined
  const rating = params.rating ? Number(params.rating) : undefined

  const { items, total, page, totalPages } = await listReviewsAdminAction({
    page: params.page ? Number(params.page) : 1,
    status,
    featured,
    rating: rating && rating >= 1 && rating <= 5 ? rating : undefined,
    search: emptyToUndefined(params.search),
    sortBy: params.sortBy === 'rating' ? 'rating' : 'createdAt',
    sortDir: params.sortDir === 'asc' ? 'asc' : 'desc',
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 text-white">
      <h1 className="mb-6 font-serif text-2xl">Review Moderation ({total})</h1>

      {/* GET-based filter form — no client JS needed for filtering/search, works with SSR pagination. Mirrors the admin offers filter form. */}
      <form className="mb-6 flex flex-wrap gap-3" method="get">
        <input
          name="search"
          defaultValue={params.search}
          placeholder="Search name, email, comment…"
          className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm"
        />
        <select name="status" defaultValue={status} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <select name="featured" defaultValue={params.featured ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">Featured &amp; not</option>
          <option value="featured">Featured</option>
          <option value="unfeatured">Not Featured</option>
        </select>
        <select name="rating" defaultValue={params.rating ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={r}>{r} star{r === 1 ? '' : 's'}</option>
          ))}
        </select>
        <button type="submit" className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-black hover:bg-amber-400">
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-neutral-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-800 bg-neutral-950 text-neutral-400">
            <tr>
              <th className="px-4 py-3">Guest</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Comment</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((review) => (
              <tr key={review.id} className="border-b border-neutral-900">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative size-10 shrink-0 overflow-hidden rounded-full border border-neutral-800 bg-neutral-900">
                      <Image
                        src={review.avatarUrl || '/placeholder-user.jpg'}
                        alt={review.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <div>{review.name}</div>
                      {review.email && <div className="text-xs text-neutral-500">{review.email}</div>}
                      {review.occasion && <div className="text-xs text-neutral-500">{review.occasion}</div>}
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <StarRating rating={review.rating} />
                </td>
                <td className="max-w-xs px-4 py-3 text-neutral-300">
                  <p className="line-clamp-2">{review.comment}</p>
                </td>
                <td className="px-4 py-3 text-xs text-neutral-400">
                  {new Date(review.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3 text-neutral-400">
                  {review.deletedAt ? 'Rejected' : review.isApproved ? 'Approved' : 'Pending'}
                  {review.isFeatured && !review.deletedAt ? ' · Featured' : ''}
                </td>
                <td className="px-4 py-3">
                  <AdminReviewRowActions
                    reviewId={review.id}
                    isApproved={review.isApproved}
                    isFeatured={review.isFeatured}
                    isRejected={!!review.deletedAt}
                  />
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-neutral-500">No reviews match these filters.</td>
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
