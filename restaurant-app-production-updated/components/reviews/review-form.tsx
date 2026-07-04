'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LuxeButton } from '@/components/ui/luxe-button'

const fieldClass =
  'h-12 w-full rounded-sm border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-gold'

export function ReviewForm() {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState(false)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (rating === 0) {
      setError(true)
      return
    }
    setError(false)
    setSubmitted(true)
  }

  return (
    <AnimatePresence mode="wait">
      {submitted ? (
        <motion.div
          key="thanks"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-5 rounded-md border border-gold/40 bg-card p-10 text-center"
        >
          <div className="flex size-16 items-center justify-center rounded-full border border-gold/50 bg-gold/10">
            <Check className="size-7 text-gold" />
          </div>
          <h3 className="font-[family-name:var(--font-heading)] text-2xl text-card-foreground">
            Thank You for Your Review
          </h3>
          <p className="max-w-sm text-pretty leading-relaxed text-muted-foreground">
            We truly appreciate you sharing your experience. Your feedback helps
            us craft even more memorable evenings.
          </p>
          <LuxeButton
            onClick={() => {
              setSubmitted(false)
              setRating(0)
            }}
            variant="outline"
          >
            Write Another
          </LuxeButton>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onSubmit={handleSubmit}
          className="flex flex-col gap-6 rounded-md border border-border bg-card p-6 md:p-8"
        >
          <div className="flex flex-col gap-3">
            <span className="text-xs uppercase tracking-luxe text-muted-foreground">
              Your Rating
            </span>
            <div
              className="flex items-center gap-1"
              role="radiogroup"
              aria-label="Rating out of 5 stars"
            >
              {Array.from({ length: 5 }).map((_, i) => {
                const value = i + 1
                const filled = (hover || rating) >= value
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} star${value === 1 ? '' : 's'}`}
                    onClick={() => {
                      setRating(value)
                      setError(false)
                    }}
                    onMouseEnter={() => setHover(value)}
                    onMouseLeave={() => setHover(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={cn(
                        'size-8',
                        filled
                          ? 'fill-gold text-gold'
                          : 'fill-transparent text-muted-foreground/40',
                      )}
                    />
                  </button>
                )
              })}
            </div>
            {error ? (
              <p className="text-xs text-destructive">
                Please select a star rating.
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              name="name"
              required
              placeholder="Your name"
              aria-label="Your name"
              autoComplete="name"
              className={fieldClass}
            />
            <input
              name="occasion"
              placeholder="Occasion (optional)"
              aria-label="Occasion"
              className={fieldClass}
            />
          </div>

          <textarea
            name="review"
            required
            rows={5}
            placeholder="Tell us about your experience..."
            aria-label="Your review"
            className="w-full rounded-sm border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-gold"
          />

          <LuxeButton type="submit" size="lg" className="w-full sm:w-auto sm:self-start">
            Submit Review
          </LuxeButton>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
