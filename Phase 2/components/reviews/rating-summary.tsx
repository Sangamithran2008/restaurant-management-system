import { StarRating } from '@/components/star-rating'
import { reviews } from '@/lib/restaurant-data'

export function RatingSummary() {
  const total = reviews.length
  const average = reviews.reduce((sum, r) => sum + r.rating, 0) / total
  const rounded = Math.round(average)

  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length
    return { star, count, percent: total ? (count / total) * 100 : 0 }
  })

  return (
    <div className="grid gap-10 rounded-md border border-border bg-card p-8 md:grid-cols-[auto_1fr] md:p-10">
      <div className="flex flex-col items-center justify-center gap-2 border-border md:border-r md:pr-10">
        <span className="font-[family-name:var(--font-heading)] text-6xl font-semibold text-gold">
          {average.toFixed(1)}
        </span>
        <StarRating rating={rounded} />
        <p className="text-sm text-muted-foreground">
          Based on {total} guest reviews
        </p>
      </div>

      <div className="flex flex-col justify-center gap-3">
        {distribution.map(({ star, count, percent }) => (
          <div key={star} className="flex items-center gap-3">
            <span className="w-14 shrink-0 text-sm text-muted-foreground">
              {star} star{star === 1 ? '' : 's'}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-gold"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="w-8 shrink-0 text-right text-sm tabular-nums text-muted-foreground">
              {count}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
