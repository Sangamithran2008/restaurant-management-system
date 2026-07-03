'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { LuxeButton } from '@/components/ui/luxe-button'

const fieldClass =
  'h-12 w-full rounded-sm border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-gold'

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <AnimatePresence mode="wait">
      {submitted ? (
        <motion.div
          key="sent"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-5 rounded-md border border-gold/40 bg-card p-10 text-center"
        >
          <div className="flex size-16 items-center justify-center rounded-full border border-gold/50 bg-gold/10">
            <Check className="size-7 text-gold" />
          </div>
          <h3 className="font-[family-name:var(--font-heading)] text-2xl text-card-foreground">
            Message Sent
          </h3>
          <p className="max-w-sm text-pretty leading-relaxed text-muted-foreground">
            Thank you for reaching out. Our team will get back to you within one
            business day.
          </p>
          <LuxeButton onClick={() => setSubmitted(false)} variant="outline">
            Send Another Message
          </LuxeButton>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 rounded-md border border-border bg-card p-6 md:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="c-name"
                className="text-xs uppercase tracking-luxe text-muted-foreground"
              >
                Name
              </label>
              <input
                id="c-name"
                name="name"
                required
                autoComplete="name"
                placeholder="Your name"
                className={fieldClass}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label
                htmlFor="c-email"
                className="text-xs uppercase tracking-luxe text-muted-foreground"
              >
                Email
              </label>
              <input
                id="c-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className={fieldClass}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="c-subject"
              className="text-xs uppercase tracking-luxe text-muted-foreground"
            >
              Subject
            </label>
            <input
              id="c-subject"
              name="subject"
              required
              placeholder="How can we help?"
              className={fieldClass}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label
              htmlFor="c-message"
              className="text-xs uppercase tracking-luxe text-muted-foreground"
            >
              Message
            </label>
            <textarea
              id="c-message"
              name="message"
              required
              rows={5}
              placeholder="Write your message..."
              className="w-full rounded-sm border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-gold"
            />
          </div>

          <LuxeButton type="submit" size="lg" className="w-full sm:w-auto sm:self-start">
            Send Message
          </LuxeButton>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
