import type { Metadata } from 'next'
import {
  CalendarCheck,
  Mail,
  Tag,
  Star,
  UtensilsCrossed,
  Send,
  Settings as SettingsIcon,
} from 'lucide-react'
import { requireRole } from '@/lib/auth/guards'
import { STAFF_ROLES, CONTACT_MANAGE_ROLES, NEWSLETTER_MANAGE_ROLES, isAdmin } from '@/lib/auth/rbac'
import {
  getReservationStats,
  getContactStats,
  getOfferStats,
  getReviewStats,
  getNewsletterStats,
  getMenuStats,
  getRecentReservations,
  getRecentContacts,
  getRecentOffers,
  getRecentReviews,
} from '@/lib/dashboard/queries'
import { DashboardStatCard } from '@/components/dashboard/dashboard-stat-card'
import { DashboardSection } from '@/components/dashboard/dashboard-section'
import { QuickActionCard } from '@/components/dashboard/quick-action-card'

export const metadata: Metadata = { title: 'Dashboard — Admin' }

// app/(admin)/admin/layout.tsx already calls requireRole(STAFF_ROLES), so
// this second call is redundant for security (defense-in-depth, cheap and
// cached per-request — same reasoning as the layout's own doc comment)
// but is what gives us a non-null, typed AuthenticatedProfile here without
// a non-null assertion. Everything on this page that goes beyond
// plain-Staff visibility (Contact stats/list, Newsletter summary, the
// Settings quick action) is gated per-section against the same role
// constants the real pages already enforce (CONTACT_MANAGE_ROLES,
// NEWSLETTER_MANAGE_ROLES, ADMIN_ROLES via isAdmin) — this page never
// queries data a plain Staff request isn't authorized to see, rather than
// fetching everything and hiding it in the UI. See lib/dashboard/queries.ts's
// file header for the same point made on the query side.
export default async function AdminDashboardPage() {
  const profile = await requireRole(STAFF_ROLES)
  const role = profile.role

  const canViewContacts = CONTACT_MANAGE_ROLES.includes(role)
  const canViewNewsletter = NEWSLETTER_MANAGE_ROLES.includes(role)
  const canViewSettings = isAdmin(role)

  const [
    reservationStats,
    offerStats,
    reviewStats,
    menuStats,
    contactStats,
    newsletterStats,
    recentReservations,
    recentOffers,
    recentReviews,
    recentContacts,
  ] = await Promise.all([
    getReservationStats(),
    getOfferStats(),
    getReviewStats(),
    getMenuStats(),
    canViewContacts ? getContactStats() : Promise.resolve(null),
    canViewNewsletter ? getNewsletterStats() : Promise.resolve(null),
    getRecentReservations(5),
    getRecentOffers(5),
    getRecentReviews(5),
    canViewContacts ? getRecentContacts(5) : Promise.resolve(null),
  ])

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 text-white">
      <div className="mb-8">
        <h1 className="font-serif text-2xl">Dashboard</h1>
        <p className="mt-1 text-neutral-400">
          Welcome back{profile.name ? `, ${profile.name}` : ''}. Here&apos;s what&apos;s happening at the restaurant today.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="mb-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        <DashboardStatCard
          label="Total Reservations"
          value={reservationStats.total}
          href="/admin/reservations"
          icon={<CalendarCheck size={18} />}
        />
        <DashboardStatCard
          label="Pending Reservations"
          value={reservationStats.pending}
          href="/admin/reservations?status=PENDING"
          icon={<CalendarCheck size={18} />}
        />
        {canViewContacts && contactStats ? (
          <>
            <DashboardStatCard
              label="Total Contacts"
              value={contactStats.total}
              href="/admin/contact-messages"
              icon={<Mail size={18} />}
            />
            <DashboardStatCard
              label="Unread Contacts"
              value={contactStats.unread}
              href="/admin/contact-messages?status=NEW"
              icon={<Mail size={18} />}
            />
          </>
        ) : null}
        <DashboardStatCard
          label="Active Offers"
          value={offerStats.active}
          href="/admin/offers"
          icon={<Tag size={18} />}
        />
        <DashboardStatCard
          label="Approved Reviews"
          value={reviewStats.approved}
          href="/admin/reviews"
          icon={<Star size={18} />}
        />
        {canViewNewsletter && newsletterStats ? (
          <DashboardStatCard
            label="Newsletter Subscribers"
            value={newsletterStats.subscribers}
            href="/admin/newsletter"
            icon={<Send size={18} />}
          />
        ) : null}
        <DashboardStatCard
          label="Menu Categories"
          value={menuStats.categories}
          href="/admin/menu"
          icon={<UtensilsCrossed size={18} />}
        />
        <DashboardStatCard
          label="Menu Items"
          value={menuStats.items}
          href="/admin/menu"
          icon={<UtensilsCrossed size={18} />}
        />
      </div>

      {/* Recent Activity */}
      <div className="mb-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <DashboardSection title="Recent Reservations" viewAllHref="/admin/reservations">
          {recentReservations.length === 0 ? (
            <p className="text-sm text-neutral-500">No reservations yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-neutral-500">
                <tr>
                  <th className="pb-2 pr-2 font-normal">Name</th>
                  <th className="pb-2 pr-2 font-normal">Date</th>
                  <th className="pb-2 pr-2 font-normal">Time</th>
                  <th className="pb-2 pr-2 font-normal">Guests</th>
                  <th className="pb-2 font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentReservations.map((r) => (
                  <tr key={r.id} className="border-t border-neutral-900">
                    <td className="py-2 pr-2">{r.name}</td>
                    <td className="py-2 pr-2 text-neutral-400">
                      {new Date(r.date).toLocaleDateString(undefined, { timeZone: 'UTC' })}
                    </td>
                    <td className="py-2 pr-2 text-neutral-400">{r.time}</td>
                    <td className="py-2 pr-2 text-neutral-400">{r.guests}</td>
                    <td className="py-2">
                      <span className={`rounded-full border px-2.5 py-0.5 text-xs ${RESERVATION_STATUS_STYLES[r.status]}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </DashboardSection>

        {canViewContacts ? (
          <DashboardSection title="Recent Contacts" viewAllHref="/admin/contact-messages">
            {!recentContacts || recentContacts.length === 0 ? (
              <p className="text-sm text-neutral-500">No contact messages yet.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="text-neutral-500">
                  <tr>
                    <th className="pb-2 pr-2 font-normal">Name</th>
                    <th className="pb-2 pr-2 font-normal">Subject</th>
                    <th className="pb-2 font-normal">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentContacts.map((c) => (
                    <tr key={c.id} className="border-t border-neutral-900">
                      <td className="py-2 pr-2">{c.name}</td>
                      <td className="py-2 pr-2 text-neutral-400">{c.subject}</td>
                      <td className="py-2">
                        <span className={`rounded-full border px-2.5 py-0.5 text-xs ${CONTACT_STATUS_STYLES[c.status]}`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </DashboardSection>
        ) : null}

        <DashboardSection title="Recent Offers" viewAllHref="/admin/offers">
          {recentOffers.length === 0 ? (
            <p className="text-sm text-neutral-500">No offers yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-neutral-500">
                <tr>
                  <th className="pb-2 pr-2 font-normal">Code</th>
                  <th className="pb-2 pr-2 font-normal">Discount</th>
                  <th className="pb-2 font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOffers.map((o) => (
                  <tr key={o.id} className="border-t border-neutral-900">
                    <td className="py-2 pr-2">{o.code}</td>
                    <td className="py-2 pr-2 text-neutral-400">
                      {o.discountType === 'PERCENTAGE' ? `${o.discountValue}%` : `$${o.discountValue}`}
                    </td>
                    <td className="py-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs ${
                          o.isActive
                            ? 'border-emerald-900/50 bg-emerald-950/40 text-emerald-300'
                            : 'border-neutral-800 bg-neutral-900 text-neutral-500'
                        }`}
                      >
                        {o.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </DashboardSection>

        <DashboardSection title="Recent Reviews" viewAllHref="/admin/reviews">
          {recentReviews.length === 0 ? (
            <p className="text-sm text-neutral-500">No approved reviews yet.</p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="text-neutral-500">
                <tr>
                  <th className="pb-2 pr-2 font-normal">Customer</th>
                  <th className="pb-2 pr-2 font-normal">Rating</th>
                  <th className="pb-2 font-normal">Approval</th>
                </tr>
              </thead>
              <tbody>
                {recentReviews.map((r) => (
                  <tr key={r.id} className="border-t border-neutral-900">
                    <td className="py-2 pr-2">{r.name}</td>
                    <td className="py-2 pr-2 text-neutral-400">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</td>
                    <td className="py-2">
                      <span className="rounded-full border border-emerald-900/50 bg-emerald-950/40 px-2.5 py-0.5 text-xs text-emerald-300">
                        Approved
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </DashboardSection>
      </div>

      {/* Newsletter Summary */}
      {canViewNewsletter && newsletterStats ? (
        <div className="mb-10">
          <DashboardSection title="Newsletter" viewAllHref="/admin/newsletter">
            <p className="text-sm text-neutral-300">
              <span className="font-serif text-2xl text-white">{newsletterStats.subscribers}</span>{' '}
              active subscriber{newsletterStats.subscribers === 1 ? '' : 's'}
            </p>
          </DashboardSection>
        </div>
      ) : null}

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 font-serif text-lg">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          <QuickActionCard label="Reservations" href="/admin/reservations" icon={<CalendarCheck size={18} />} />
          {canViewContacts ? (
            <QuickActionCard label="Contacts" href="/admin/contact-messages" icon={<Mail size={18} />} />
          ) : null}
          <QuickActionCard label="Menu" href="/admin/menu" icon={<UtensilsCrossed size={18} />} />
          <QuickActionCard label="Offers" href="/admin/offers" icon={<Tag size={18} />} />
          <QuickActionCard label="Reviews" href="/admin/reviews" icon={<Star size={18} />} />
          {canViewNewsletter ? (
            <QuickActionCard label="Newsletter" href="/admin/newsletter" icon={<Send size={18} />} />
          ) : null}
          {canViewSettings ? (
            <QuickActionCard label="Settings" href="/admin/settings" icon={<SettingsIcon size={18} />} />
          ) : null}
        </div>
      </div>
    </div>
  )
}

// Badge color conventions extend the pattern already established by
// app/(admin)/admin/contact-messages/page.tsx's STATUS_STYLES — amber for
// "needs attention", emerald for a positive/completed terminal state,
// neutral for a settled/read state, red for a negative terminal state —
// rather than inventing a new color language for this one page.
const RESERVATION_STATUS_STYLES: Record<
  'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED',
  string
> = {
  PENDING: 'bg-amber-950/40 text-amber-300 border-amber-900/50',
  CONFIRMED: 'bg-emerald-950/40 text-emerald-300 border-emerald-900/50',
  COMPLETED: 'bg-neutral-800 text-neutral-300 border-neutral-700',
  CANCELLED: 'bg-red-950/40 text-red-300 border-red-900/50',
}

const CONTACT_STATUS_STYLES: Record<'NEW' | 'READ' | 'REPLIED' | 'ARCHIVED', string> = {
  NEW: 'bg-amber-950/40 text-amber-300 border-amber-900/50',
  READ: 'bg-neutral-800 text-neutral-300 border-neutral-700',
  REPLIED: 'bg-emerald-950/40 text-emerald-300 border-emerald-900/50',
  ARCHIVED: 'bg-neutral-900 text-neutral-500 border-neutral-800',
}
