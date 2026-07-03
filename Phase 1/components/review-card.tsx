import Image from 'next/image'
import { Quote } from 'lucide-react'
import type { Review } from '@/lib/restaurant-data'
import { StarRating } from '@/components/star-rating'

export function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="flex h-full flex-col gap-5 rounded-md border border-border bg-card p-7">
      <Quote className="size-8 text-gold/40" />
      <blockquote className="flex-1 text-pretty leading-relaxed text-card-foreground">
        “{review.text}”
      </blockquote>
      <StarRating rating={review.rating} />
      <figcaption className="flex items-center gap-3 border-t border-border pt-5">
        <div className="relative size-11 overflow-hidden rounded-full">
          <Image
            src={review.avatar || '/placeholder.svg'}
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
            {review.occasion} · {review.date}
          </p>
        </div>
      </figcaption>
    </figure>
  )
}
