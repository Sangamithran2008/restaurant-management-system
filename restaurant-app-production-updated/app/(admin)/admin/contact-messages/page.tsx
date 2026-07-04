import type { Metadata } from 'next'
import Link from 'next/link'
import type { ContactMessageStatus } from '@prisma/client'
import { listContactMessagesAction } from '@/actions/contact.actions'
import { requireRole } from '@/lib/auth/guards'
import { CONTACT_MANAGE_ROLES } from '@/lib/auth/rbac'
import { ContactMessageRowActions } from '@/components/contact/contact-message-row-actions'

export const metadata: Metadata = { title: 'Contact Messages — Admin' }

type SearchParams = {
  page?: string
  status?: string
  search?: string
  sortBy?: string
  sortDir?: string
}

const VALID_STATUSES: ContactMessageStatus[] = ['NEW', 'READ', 'REPLIED', 'ARCHIVED']

const STATUS_STYLES: Record<ContactMessageStatus, string> = {
  NEW: 'bg-amber-950/40 text-amber-300 border-amber-900/50',
  READ: 'bg-neutral-800 text-neutral-300 border-neutral-700',
  REPLIED: 'bg-emerald-950/40 text-emerald-300 border-emerald-900/50',
  ARCHIVED: 'bg-neutral-900 text-neutral-500 border-neutral-800',
}

function emptyToUndefined(value?: string) {
  return value && value.trim() !== '' ? value : undefined
}

// This route is under app/(admin)/admin/, whose layout already requires
// STAFF+ — but contact messages are Admin/Manager/Super Admin only (plain
// Staff excluded, per the Phase 6 spec), so this page adds its own tighter
// requireRole call, same pattern as app/(admin)/admin/settings/page.tsx.
export default async function ContactMessagesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  await requireRole(CONTACT_MANAGE_ROLES)
  const params = await searchParams

  const statusParam = emptyToUndefined(params.status)
  const validatedStatus = statusParam && VALID_STATUSES.includes(statusParam as ContactMessageStatus)
    ? (statusParam as ContactMessageStatus)
    : undefined

  const { messages, total, page, totalPages } = await listContactMessagesAction({
    page: params.page ? Number(params.page) : 1,
    status: validatedStatus,
    search: emptyToUndefined(params.search),
    sortBy: params.sortBy === 'status' ? 'status' : 'createdAt',
    sortDir: params.sortDir === 'asc' ? 'asc' : 'desc',
  })

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 text-white">
      <h1 className="mb-6 font-serif text-2xl">Contact Messages ({total})</h1>

      {/* GET-based filter form — no client JS needed, works with SSR pagination */}
      <form className="mb-6 flex flex-wrap gap-3" method="get">
        <input
          name="search"
          defaultValue={params.search}
          placeholder="Search name, email, subject, message…"
          className="w-72 rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm"
        />
        <select name="status" defaultValue={params.status ?? ''} className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm">
          <option value="">All statuses</option>
          <option value="NEW">New</option>
          <option value="READ">Read</option>
          <option value="REPLIED">Replied</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <button type="submit" className="rounded-md bg-amber-500 px-4 py-2 text-sm font-medium text-black hover:bg-amber-400">
          Filter
        </button>
      </form>

      <div className="overflow-x-auto rounded-lg border border-neutral-800">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-800 bg-neutral-950 text-neutral-400">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">From</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {messages.map((m) => (
              <tr key={m.id} className={`border-b border-neutral-900 ${m.status === 'NEW' ? 'bg-neutral-950/60' : ''}`}>
                <td className="px-4 py-3 text-neutral-400">
                  {new Date(m.createdAt).toLocaleDateString()}
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/contact-messages/${m.id}`} className="hover:text-amber-500">
                    {m.name}
                  </Link>
                  <div className="text-xs text-neutral-500">{m.email}</div>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/contact-messages/${m.id}`} className="hover:text-amber-500">
                    {m.subject}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full border px-2.5 py-0.5 text-xs ${STATUS_STYLES[m.status]}`}>{m.status}</span>
                </td>
                <td className="px-4 py-3">
                  <ContactMessageRowActions messageId={m.id} currentStatus={m.status} />
                </td>
              </tr>
            ))}
            {messages.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-neutral-500">No messages match these filters.</td>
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
