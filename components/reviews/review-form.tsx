'use client'

import { startTransition, useActionState, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Star } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LuxeButton } from '@/components/ui/luxe-button'
import { submitReviewAction } from '@/actions/review.actions'

// ============================================================================
// Phase 7 Unit 4 — wired to submitReviewAction (Validation -> Honeypot ->
// Rate Limit -> Prisma -> revalidatePath, per the project's public-form
// security pipeline). Keeps the original star-picker UI/animation exactly
// as before; only the submit path and field set changed (added email +
// renamed "review" -> "comment" to match Review.comment).
// ============================================================================

const fieldClass =
  'h-12 w-full rounded-sm border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-gold'

export function ReviewForm() {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [ratingError, setRatingError] = useState(false)
  const [state, formAction, isPending] = useActionState(submitReviewAction, null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (rating === 0) {
      setRatingError(true)
      return
    }
    setRatingError(false)
    const formData = new FormData(e.currentTarget)
    formData.set('rating', String(rating))
    startTransition(() => formAction(formData))
  }

  const submitted = state?.success === true
  const pending = isPending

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
            We truly appreciate you sharing your experience. Your review is now
            awaiting a quick check from our team before it appears on the site.
          </p>
          <LuxeButton onClick={() => window.location.reload()} variant="outline">
            Write Another
          </LuxeButton>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-6 rounded-md border border-border bg-card p-6 md:p-8"
        >
          {state && !state.success && (
            <p role="alert" className="rounded-sm border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {state.error}
            </p>
          )}

          {/* Honeypot — hidden from real visitors via CSS, left blank; a
              filled value silently short-circuits the action to a fake
              success. Same pattern as ContactForm/ReservationForm. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            className="absolute left-[-9999px] h-0 w-0 opacity-0"
            aria-hidden="true"
          />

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
                      setRatingError(false)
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
            {ratingError ? (
              <p className="text-xs text-destructive">
                Please select a star rating.
              </p>
            ) : (
              state?.fieldErrors?.rating && (
                <p className="text-xs text-destructive">{state.fieldErrors.rating[0]}</p>
              )
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <input
                name="name"
                required
                placeholder="Your name"
                aria-label="Your name"
                autoComplete="name"
                className={fieldClass}
              />
              {state?.fieldErrors?.name && (
                <p className="mt-1.5 text-xs text-destructive">{state.fieldErrors.name[0]}</p>
              )}
            </div>
            <div>
              <input
                name="email"
                type="email"
                placeholder="Email (optional)"
                aria-label="Your email"
                autoComplete="email"
                className={fieldClass}
              />
              {state?.fieldErrors?.email && (
                <p className="mt-1.5 text-xs text-destructive">{state.fieldErrors.email[0]}</p>
              )}
            </div>
          </div>

          <div>
            <input
              name="occasion"
              placeholder="Occasion (optional)"
              aria-label="Occasion"
              className={fieldClass}
            />
            {state?.fieldErrors?.occasion && (
              <p className="mt-1.5 text-xs text-destructive">{state.fieldErrors.occasion[0]}</p>
            )}
          </div>

          <div>
            <textarea
              name="comment"
              required
              rows={5}
              placeholder="Tell us about your experience..."
              aria-label="Your review"
              className="w-full rounded-sm border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-gold"
            />
            {state?.fieldErrors?.comment && (
              <p className="mt-1.5 text-xs text-destructive">{state.fieldErrors.comment[0]}</p>
            )}
          </div>

          <LuxeButton type="submit" size="lg" disabled={pending} className="w-full sm:w-auto sm:self-start">
            {pending ? 'Submitting…' : 'Submit Review'}
          </LuxeButton>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
