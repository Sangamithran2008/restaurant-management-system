import type { Metadata } from 'next'
import { PageHero } from '@/components/page-hero'
import { SectionHeading } from '@/components/section-heading'
import { ReviewCard } from '@/components/review-card'
import { RatingSummary } from '@/components/reviews/rating-summary'
import { ReviewForm } from '@/components/reviews/review-form'
import { Reveal } from '@/components/motion/reveal'
import { getApprovedReviews, getReviewRatingSummary } from '@/lib/reviews/queries'

export const metadata: Metadata = {
  title: 'Reviews',
  description:
    'Read what our guests say about Maison Doré and share your own experience. See our average rating and detailed guest reviews.',
}

// Phase 7 Unit 4: reads live, approved Review rows via lib/reviews/queries.ts
// instead of the static lib/restaurant-data.ts array — mirrors how
// app/menu/page.tsx was rewired to getMenuItems() in an earlier unit.
export default async function ReviewsPage() {
  const [reviews, summary] = await Promise.all([getApprovedReviews(), getReviewRatingSummary()])

  return (
    <>
      <PageHero
        eyebrow="Guest Voices"
        title="Reviews & Ratings"
        description="The moments our guests remember most, in their own words."
        image="/images/interior-dining.png"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Reviews' }]}
      />

      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <Reveal>
            <RatingSummary summary={summary} />
          </Reveal>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review, i) => (
              <Reveal key={review.id} delay={(i % 3) * 0.1}>
                <ReviewCard review={review} />
              </Reveal>
            ))}
            {reviews.length === 0 && (
              <p className="col-span-full text-center text-muted-foreground">
                Be the first to share your experience below.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="bg-card py-20 md:py-28">
        <div className="mx-auto max-w-3xl px-4 md:px-8">
          <SectionHeading
            eyebrow="Share Your Experience"
            title="Write a Review"
            description="We would love to hear about your evening with us."
          />
          <div className="mt-12">
            <ReviewForm />
          </div>
        </div>
      </section>
    </>
  )
}
