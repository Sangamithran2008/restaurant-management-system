'use server'

import { revalidatePath } from 'next/cache'
import { Prisma, type ContactMessageStatus } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/auth/guards'
import { CONTACT_MANAGE_ROLES } from '@/lib/auth/rbac'
import { checkRateLimit, getClientIp } from '@/lib/rate-limit'
import { queueCustomerAcknowledgementEmail, queueAdminNewMessageNotification } from '@/lib/contact/notifications'
import {
  submitContactMessageSchema,
  updateContactStatusSchema,
  listContactMessagesQuerySchema,
  type ListContactMessagesQuery,
} from '@/lib/validations/contact.schema'

// ============================================================================
// Contact Message Server Actions
// ----------------------------------------------------------------------------
// Same conventions as auth.actions.ts / reservation.actions.ts: every
// action re-validates with Zod server-side, returns a serializable result
// instead of throwing for expected failures, and uses lib/auth/guards.ts
// for authorization — never a client-sent role.
// ============================================================================

export type ActionResult<T = undefined> =
  | ({ success: true } & (T extends undefined ? { data?: T } : { data: T }))
  | { success: false; error: string; fieldErrors?: Record<string, string[]> }

// ----------------------------------------------------------------------------
// Submit Contact Message — public (matches RLS's contact_messages_public_insert)
// ----------------------------------------------------------------------------
export async function submitContactMessageAction(
  _prevState: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const ip = await getClientIp()
  // Looser than reservation creation (5/10min) since a genuine user might
  // reasonably send a follow-up message, but still hostile to scripted spam.
  if (!checkRateLimit(`contact:submit:${ip}`, 5, 10 * 60 * 1000)) {
    return { success: false, error: 'Too many messages sent. Please try again in a few minutes.' }
  }

  const raw = {
    name: formData.get('name'),
    email: formData.get('email'),
    phone: formData.get('phone'),
    subject: formData.get('subject'),
    message: formData.get('message'),
    website: formData.get('website'),
  }

  const parsed = submitContactMessageSchema.safeParse(raw)
  if (!parsed.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  // Honeypot tripped — pretend success, write nothing.
  if (parsed.data.website) {
    return { success: true }
  }

  const { name, email, phone, subject, message } = parsed.data

  // Duplicate-submission guard: the same email submitting the exact same
  // subject+message within a short window is almost always a double-click
  // or a resubmit-on-back-navigation, not two genuine distinct messages.
  const recentDuplicate = await prisma.contactMessage.findFirst({
    where: {
      email,
      subject,
      message,
      deletedAt: null,
      createdAt: { gte: new Date(Date.now() - 5 * 60 * 1000) },
    },
    select: { id: true },
  })
  if (recentDuplicate) {
    // Treat as success from the sender's point of view — their message
    // genuinely was received (the first time), no need to alarm them.
    return { success: true }
  }

  try {
    const created = await prisma.contactMessage.create({
      data: { name, email, phone: phone || null, subject, message },
      select: { id: true },
    })

    // Fire-and-forget queueing — a notification failure must never fail
    // the user's form submission; the message is already saved.
    await Promise.allSettled([
      queueCustomerAcknowledgementEmail({
        contactMessageId: created.id,
        recipientEmail: email,
        recipientName: name,
        subject,
      }),
      queueAdminNewMessageNotification({
        contactMessageId: created.id,
        senderName: name,
        senderEmail: email,
        subject,
      }),
    ])

    revalidatePath('/admin/contact-messages')
    return { success: true }
  } catch (error) {
    console.error('submitContactMessageAction failed:', error)
    return { success: false, error: 'Something went wrong sending your message. Please try again.' }
  }
}

// ----------------------------------------------------------------------------
// Get Contact Message — staff only
// ----------------------------------------------------------------------------
export async function getContactMessageAction(messageId: string) {
  await requireRole(CONTACT_MANAGE_ROLES)

  const message = await prisma.contactMessage.findUnique({ where: { id: messageId } })
  if (!message || message.deletedAt) return null
  return message
}

// ----------------------------------------------------------------------------
// List Contact Messages — staff only, paginated/filterable/sortable
// ----------------------------------------------------------------------------
export async function listContactMessagesAction(query: Partial<ListContactMessagesQuery>) {
  await requireRole(CONTACT_MANAGE_ROLES)

  const parsed = listContactMessagesQuerySchema.safeParse(query)
  if (!parsed.success) {
    return { messages: [], total: 0, page: 1, pageSize: 20, totalPages: 0 }
  }
  const { page, pageSize, status, search, sortBy, sortDir } = parsed.data

  const where: Prisma.ContactMessageWhereInput = {
    deletedAt: null,
    ...(status && { status }),
    ...(search && {
      OR: [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { subject: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } },
      ],
    }),
  }

  const [messages, total] = await prisma.$transaction([
    prisma.contactMessage.findMany({
      where,
      orderBy: { [sortBy]: sortDir } as Prisma.ContactMessageOrderByWithRelationInput,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.contactMessage.count({ where }),
  ])

  return { messages, total, page, pageSize, totalPages: Math.ceil(total / pageSize) }
}

// ----------------------------------------------------------------------------
// Update Contact Status — staff only (covers Mark as Read / Replied / Archive)
// ----------------------------------------------------------------------------
export async function updateContactStatusAction(
  messageId: string,
  status: ContactMessageStatus,
): Promise<ActionResult> {
  await requireRole(CONTACT_MANAGE_ROLES)

  const parsed = updateContactStatusSchema.safeParse({ messageId, status })
  if (!parsed.success) {
    return { success: false, error: 'Invalid input.' }
  }

  const existing = await prisma.contactMessage.findUnique({
    where: { id: messageId },
    select: { deletedAt: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Message not found.' }
  }

  await prisma.contactMessage.update({
    where: { id: messageId },
    data: {
      status: parsed.data.status,
      readAt: parsed.data.status === 'READ' ? new Date() : undefined,
      repliedAt: parsed.data.status === 'REPLIED' ? new Date() : undefined,
    },
  })

  revalidatePath('/admin/contact-messages')
  return { success: true }
}

/** Convenience wrapper — opening a message in the admin UI marks it read unless it's already past NEW. */
export async function markContactMessageReadIfNewAction(messageId: string): Promise<void> {
  const profile = await requireRole(CONTACT_MANAGE_ROLES)
  const existing = await prisma.contactMessage.findUnique({
    where: { id: messageId },
    select: { status: true, deletedAt: true },
  })
  if (!existing || existing.deletedAt || existing.status !== 'NEW') return

  await prisma.contactMessage.update({
    where: { id: messageId },
    data: { status: 'READ', readAt: new Date() },
  })
  void profile // guard already enforced the read; profile unused beyond that
  revalidatePath('/admin/contact-messages')
}

// ----------------------------------------------------------------------------
// Delete Contact Message — staff only (soft delete, matches this project's
// deletedAt convention so nothing is unrecoverably lost from an admin
// mis-click)
// ----------------------------------------------------------------------------
export async function deleteContactMessageAction(messageId: string): Promise<ActionResult> {
  const profile = await requireRole(CONTACT_MANAGE_ROLES)

  const existing = await prisma.contactMessage.findUnique({
    where: { id: messageId },
    select: { deletedAt: true },
  })
  if (!existing || existing.deletedAt) {
    return { success: false, error: 'Message not found.' }
  }

  await prisma.$transaction([
    prisma.contactMessage.update({ where: { id: messageId }, data: { deletedAt: new Date() } }),
    prisma.auditLog.create({
      data: {
        actorId: profile.id,
        action: 'CONTACT_MESSAGE_DELETED',
        entityType: 'ContactMessage',
        entityId: messageId,
      },
    }),
  ])

  revalidatePath('/admin/contact-messages')
  return { success: true }
}
