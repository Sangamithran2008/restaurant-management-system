import { ReviewCard } from '@/components/review-card'
import { SectionHeading } from '@/components/section-heading'
import { LuxeButton } from '@/components/ui/luxe-button'
import { getFeaturedReviews } from '@/lib/reviews/queries'

// Phase 7 Unit 4: now an async Server Component reading live, approved +
// featured Review rows via lib/reviews/queries.ts instead of slicing the
// static lib/restaurant-data.ts array.
export async function Testimonials() {
  const featured = await getFeaturedReviews(3)

  if (featured.length === 0) return null

  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          eyebrow="Guest Stories"
          title="Loved by Our Guests"
          description="A few words from the people who make every evening worthwhile."
        />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {featured.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <LuxeButton href="/reviews" variant="outline">
            Read All Reviews
          </LuxeButton>
        </div>
      </div>
    </section>
  )
}
