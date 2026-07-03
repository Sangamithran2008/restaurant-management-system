'use client'

import { useActionState, startTransition, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { submitContactMessageSchema, type SubmitContactMessageInput } from '@/lib/validations/contact.schema'
import { submitContactMessageAction } from '@/actions/contact.actions'

// ============================================================================
// NOTE ON THIS FILE — same as reservation-form.tsx (Phase 5)
// ----------------------------------------------------------------------------
// The real Contact page/form (design, layout, field styling) hasn't been
// part of any upload in this conversation. This is a functional connector:
// validates with the same Zod schema the server re-checks, calls
// submitContactMessageAction, and shows a success/error state.
//
// To wire into your existing Contact form instead: keep its JSX/styling,
// replace its onSubmit with `onValid` below, keep input `name` attributes
// matching this schema's field names if submitting via a native
// <form action> instead of the FormData building shown here.
// ============================================================================

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(submitContactMessageAction, null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubmitContactMessageInput>({ resolver: zodResolver(submitContactMessageSchema) })

  const onValid = (data: SubmitContactMessageInput) => {
    const formData = new FormData()
    formData.set('name', data.name)
    formData.set('email', data.email)
    formData.set('phone', data.phone ?? '')
    formData.set('subject', data.subject)
    formData.set('message', data.message)
    formData.set('website', '') // honeypot
    startTransition(() => formAction(formData))
  }

  // Clear the form only once the server confirms success — resetting
  // optimistically on submit would wipe a genuine validation/rate-limit
  // failure's input, forcing the person to retype everything.
  useEffect(() => {
    if (state?.success) reset()
  }, [state, reset])

  if (state?.success) {
    return (
      <div className="w-full max-w-lg rounded-lg border border-neutral-800 bg-neutral-950 p-8 text-center">
        <h2 className="font-serif text-2xl text-white">Message Sent</h2>
        <p className="mt-3 text-neutral-400">
          Thank you for reaching out. We&apos;ve received your message and will get back to you shortly.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="w-full max-w-lg space-y-5">
      {state && !state.success && (
        <div role="alert" className="rounded-md border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {state.error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Name</label>
          <input id="name" {...register('name')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
          {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Email</label>
          <input id="email" type="email" {...register('email')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
          {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="phone" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Phone (optional)</label>
        <input id="phone" type="tel" placeholder="+1 555 555 5555" {...register('phone')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
        {errors.phone && <p className="mt-1.5 text-xs text-red-400">{errors.phone.message}</p>}
      </div>

      <div>
        <label htmlFor="subject" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Subject</label>
        <input id="subject" {...register('subject')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
        {errors.subject && <p className="mt-1.5 text-xs text-red-400">{errors.subject.message}</p>}
      </div>

      <div>
        <label htmlFor="message" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Message</label>
        <textarea id="message" rows={5} {...register('message')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
        {errors.message && <p className="mt-1.5 text-xs text-red-400">{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-amber-500 px-4 py-2.5 font-medium text-black transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  )
}
