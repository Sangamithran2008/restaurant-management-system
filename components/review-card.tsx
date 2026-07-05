import Image from 'next/image'
import { Quote } from 'lucide-react'
import { StarRating } from '@/components/star-rating'

// Phase 7 Unit 4: shape now matches lib/reviews/queries.ts's PublicReview
// (the live `Review` table) instead of the old lib/restaurant-data.ts
// static array. `date` is derived from `createdAt` at render time so
// callers don't need to pre-format it.
export type DisplayReview = {
  name: string
  avatarUrl: string | null
  rating: number
  occasion: string | null
  comment: string
  createdAt: Date | string
}

export function ReviewCard({ review }: { review: DisplayReview }) {
  const date = new Date(review.createdAt).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  })

  return (
    <figure className="flex h-full flex-col gap-5 rounded-md border border-border bg-card p-7">
      <Quote className="size-8 text-gold/40" />
      <blockquote className="flex-1 text-pretty leading-relaxed text-card-foreground">
        “{review.comment}”
      </blockquote>
      <StarRating rating={review.rating} />
      <figcaption className="flex items-center gap-3 border-t border-border pt-5">
        <div className="relative size-11 overflow-hidden rounded-full">
          <Image
            src={review.avatarUrl || '/placeholder-user.jpg'}
            alt={review.name}
            fill
            sizes="44px"
            className="object-cover"
          />
        </div>
        <div>
          <p className="text-sm font-medium text-card-foreground">
            {review.name}
          </p>
          <p className="text-xs text-muted-foreground">
            {review.occasion ? `${review.occasion} · ` : ''}
            {date}
          </p>
        </div>
      </figcaption>
    </figure>
  )
}
