import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth/guards'
import { CONTACT_MANAGE_ROLES } from '@/lib/auth/rbac'
import { markContactMessageReadIfNewAction } from '@/actions/contact.actions'
import { ContactMessageRowActions } from '@/components/contact/contact-message-row-actions'

export const metadata: Metadata = { title: 'Message Details — Admin' }

export default async function ContactMessageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireRole(CONTACT_MANAGE_ROLES) // see the list page's note — tighter than the (admin) layout's STAFF+ check
  const { id } = await params

  const message = await prisma.contactMessage.findUnique({ where: { id } })
  if (!message || message.deletedAt) notFound()

  // Opening the message is the "mark as read" trigger — matches the
  // conventional inbox UX (Gmail, etc.) rather than requiring a separate
  // manual click for the common case; staff can still set it back to NEW
  // or any other status via the dropdown below.
  if (message.status === 'NEW') {
    await markContactMessageReadIfNewAction(id)
    message.status = 'READ'
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-white">
      <h1 className="mb-6 font-serif text-2xl">Message Details</h1>

      <div className="space-y-4 rounded-lg border border-neutral-800 bg-neutral-950 p-6">
        <Row label="From" value={`${message.name} <${message.email}>`} />
        {message.phone && <Row label="Phone" value={message.phone} />}
        <Row label="Subject" value={message.subject} />
        <div>
          <span className="text-sm text-neutral-500">Message</span>
          <p className="mt-2 whitespace-pre-wrap text-sm text-neutral-200">{message.message}</p>
        </div>
        <Row label="Received" value={new Date(message.createdAt).toLocaleString()} />
        {message.repliedAt && <Row label="Replied" value={new Date(message.repliedAt).toLocaleString()} />}

        <div className="border-t border-neutral-800 pt-4">
          <ContactMessageRowActions messageId={message.id} currentStatus={message.status} />
        </div>

        <p className="text-xs text-neutral-600">
          Replying is handled through your email client for now (mailto below) — the acknowledgement/notification
          emails are queued in NotificationLog but not yet sent by a provider (see lib/contact/notifications.ts).
        </p>
        <a
          href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
          className="inline-block rounded-md border border-neutral-700 px-4 py-2 text-sm hover:border-amber-500 hover:text-amber-500"
        >
          Reply via Email
        </a>
      </div>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <span className="text-neutral-500">{label}</span>
      <span className="text-right text-neutral-200">{value}</span>
    </div>
  )
}
