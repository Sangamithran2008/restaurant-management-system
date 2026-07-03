import { OfferCard } from '@/components/offer-card'
import { SectionHeading } from '@/components/section-heading'
import { LuxeButton } from '@/components/ui/luxe-button'
import { offers } from '@/lib/restaurant-data'

export function OffersPreview() {
  const preview = offers.slice(0, 2)

  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          eyebrow="Special Offers"
          title="Reasons to Celebrate"
          description="Curated experiences and seasonal offers to make your visit even more memorable."
        />
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {preview.map((offer) => (
            <OfferCard key={offer.code} offer={offer} />
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <LuxeButton href="/offers" variant="outline">
            View All Offers
          </LuxeButton>
        </div>
      </div>
    </section>
  )
}
