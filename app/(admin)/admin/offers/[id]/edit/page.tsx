import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { requireRole } from '@/lib/auth/guards'
import { OFFER_MANAGE_ROLES } from '@/lib/auth/rbac'
import { getOfferAdminAction } from '@/actions/offer.actions'
import { AdminOfferEditForm } from '@/components/offers/admin-offer-edit-form'

export const metadata: Metadata = { title: 'Edit Offer — Admin' }

// Tighter than the (admin) layout's STAFF+ check — see the note on
// app/(admin)/admin/offers/new/page.tsx.
export default async function EditOfferPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole(OFFER_MANAGE_ROLES)
  const { id } = await params

  const offer = await getOfferAdminAction(id)
  if (!offer) notFound()

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-white">
      <h1 className="mb-6 font-serif text-2xl">Edit Offer</h1>
      <AdminOfferEditForm offer={offer} />
    </div>
  )
}
