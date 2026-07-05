'use client'

import { useActionState, startTransition, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, Send } from 'lucide-react'
import { subscribeNewsletterSchema, type SubscribeNewsletterInput } from '@/lib/validations/newsletter.schema'
import { subscribeNewsletterAction } from '@/actions/newsletter.actions'

export function NewsletterForm() {
  const [state, formAction, isPending] = useActionState(subscribeNewsletterAction, null)
  const [submitted, setSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SubscribeNewsletterInput>({ resolver: zodResolver(subscribeNewsletterSchema) })

  const onValid = (data: SubscribeNewsletterInput) => {
    const formData = new FormData()
    formData.set('email', data.email)
    formData.set('website', '') // honeypot — always empty for a real visitor
    startTransition(() => formAction(formData))
  }

  useEffect(() => {
    if (state?.success) {
      setSubmitted(true)
      reset()
    }
  }, [state, reset])

  if (submitted) {
    return (
      <div className="flex items-center gap-2 rounded-sm border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-gold">
        <Check className="size-4" />
        <span>Thank you — you&apos;re on the list.</span>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="flex flex-col gap-3">
      {state && !state.success && (
        <div role="alert" className="rounded-sm border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {state.error}
        </div>
      )}

      <div className="relative flex items-center gap-2 rounded-sm border border-border bg-background px-3 py-1 focus-within:border-gold">
        <input
          type="email"
          required
          {...register('email')}
          placeholder="Your email address"
          aria-label="Email address"
          className="h-10 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        {/* Honeypot — hidden from real visitors off-canvas rather than via
            display:none (some scrapers skip display:none fields). A bot
            filling every field types here; a human never sees it. */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website')}
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
          aria-hidden="true"
        />
        <button
          type="submit"
          disabled={isPending}
          aria-label="Subscribe"
          className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-gold text-primary-foreground transition-colors hover:bg-[var(--gold-soft)] disabled:opacity-60"
        >
          <Send className="size-4" />
        </button>
      </div>
      {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
    </form>
  )
}
