import 'server-only'
import { prisma } from '@/lib/prisma'

// ============================================================================
// Contact Message Notifications — Integration Point
// ----------------------------------------------------------------------------
// Per Phase 6 scope: "prepare integration points... do NOT integrate
// external email providers yet." This queues a NotificationLog row (the
// model already exists from Phase 3, purpose-built for exactly this) with
// status PENDING instead of calling Resend/SendGrid directly.
//
// Wiring in a real provider later is a one-file change: replace the body
// of `dispatchPendingNotification` (or add a cron/queue worker that polls
// NotificationLog where status = PENDING) with an actual Resend/SendGrid
// call, then update the row's status/sentAt/providerRef. Nothing in
// actions/contact.actions.ts needs to change — it only ever calls these
// two queue functions, never a provider SDK directly.
// ============================================================================

export async function queueCustomerAcknowledgementEmail(params: {
  contactMessageId: string
  recipientEmail: string
  recipientName: string
  subject: string
}): Promise<void> {
  await prisma.notificationLog.create({
    data: {
      channel: 'EMAIL',
      recipient: params.recipientEmail,
      subject: `We received your message: ${params.subject}`,
      template: 'contact_acknowledgement',
      status: 'PENDING',
      payload: {
        contactMessageId: params.contactMessageId,
        recipientName: params.recipientName,
      },
    },
  })
}

export async function queueAdminNewMessageNotification(params: {
  contactMessageId: string
  senderName: string
  senderEmail: string
  subject: string
}): Promise<void> {
  const adminEmail = process.env.CONTACT_NOTIFICATION_EMAIL
  if (!adminEmail) {
    // No destination configured yet — skip queueing rather than create a
    // NotificationLog row with nowhere to send. Set
    // CONTACT_NOTIFICATION_EMAIL in .env once this is wired up for real.
    return
  }

  await prisma.notificationLog.create({
    data: {
      channel: 'EMAIL',
      recipient: adminEmail,
      subject: `New contact message: ${params.subject}`,
      template: 'contact_admin_notification',
      status: 'PENDING',
      payload: {
        contactMessageId: params.contactMessageId,
        senderName: params.senderName,
        senderEmail: params.senderEmail,
      },
    },
  })
}
