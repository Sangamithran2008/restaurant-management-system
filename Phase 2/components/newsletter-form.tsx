'use client'

import { useState } from 'react'
import { Check, Send } from 'lucide-react'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setSubmitted(true)
    setEmail('')
  }

  if (submitted) {
    return (
      <div className="flex items-center gap-2 rounded-sm border border-gold/40 bg-gold/10 px-4 py-3 text-sm text-gold">
        <Check className="size-4" />
        <span>Thank you — you&apos;re on the list.</span>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <div className="flex items-center gap-2 rounded-sm border border-border bg-background px-3 py-1 focus-within:border-gold">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className="h-10 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="submit"
          aria-label="Subscribe"
          className="flex size-9 items-center justify-center rounded-sm bg-gold text-primary-foreground transition-colors hover:bg-[var(--gold-soft)]"
        >
          <Send className="size-4" />
        </button>
      </div>
    </form>
  )
}
