import { z } from 'zod'
import { ContactMessageStatus } from '@prisma/client'

// ============================================================================
// Contact Message Validation Schemas
// ----------------------------------------------------------------------------
// Same split as every other domain in this project: shared shape for React
// Hook Form (client, instant feedback) and Server Actions (server, the only
// validation actually trusted).
// ============================================================================

export const submitContactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[1-9]\d{7,14}$/, 'Enter a valid phone number')
    .optional()
    .or(z.literal('')),
  subject: z.string().trim().min(3, 'Subject must be at least 3 characters').max(150),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000),
  // Honeypot — same pattern as the signup and reservation forms.
  website: z.string().max(0).optional().or(z.literal('')),
})

export type SubmitContactMessageInput = z.infer<typeof submitContactMessageSchema>

export const updateContactStatusSchema = z.object({
  messageId: z.string().uuid(),
  status: z.nativeEnum(ContactMessageStatus),
})

export const listContactMessagesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(ContactMessageStatus).optional(),
  search: z.string().trim().max(200).optional(), // matches name/email/subject/message
  sortBy: z.enum(['createdAt', 'status']).default('createdAt'),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
})

export type ListContactMessagesQuery = z.infer<typeof listContactMessagesQuerySchema>
