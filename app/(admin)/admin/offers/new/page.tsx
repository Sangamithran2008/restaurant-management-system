import type { Metadata } from 'next'
import { requireRole } from '@/lib/auth/guards'
import { OFFER_MANAGE_ROLES } from '@/lib/auth/rbac'
import { AdminOfferCreateForm } from '@/components/offers/admin-offer-create-form'

export const metadata: Metadata = { title: 'New Offer — Admin' }

// Tighter than the (admin) layout's STAFF+ check: offer writes are
// OFFER_MANAGE_ROLES only (Super Admin/Admin/Manager) — same pattern as
// app/(admin)/admin/menu/new/page.tsx.
export default async function NewOfferPage() {
  await requireRole(OFFER_MANAGE_ROLES)

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-white">
      <h1 className="mb-6 font-serif text-2xl">New Offer</h1>
      <AdminOfferCreateForm />
    </div>
  )
}
