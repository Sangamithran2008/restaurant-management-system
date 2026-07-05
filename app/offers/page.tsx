import type { Metadata } from 'next'
import Image from 'next/image'
import { Sparkles, UtensilsCrossed } from 'lucide-react'
import { PageHero } from '@/components/page-hero'
import { SectionHeading } from '@/components/section-heading'
import { OfferCard } from '@/components/offer-card'
import { Countdown } from '@/components/offers/countdown'
import { CouponCard, type Coupon } from '@/components/offers/coupon-card'
import { LuxeButton } from '@/components/ui/luxe-button'
import { Reveal } from '@/components/motion/reveal'
import { getOffers } from '@/lib/offers/queries'

export const metadata: Metadata = {
  title: 'Offers & Promotions',
  description:
    'Discover exclusive offers at Maison Doré — weekend specials, festival menus, combo deals and coupon codes for a memorable fine-dining experience.',
}

// Phase 7 Unit 6: reads live, visible Offer rows via lib/offers/queries.ts
// instead of the static `offers` array in lib/restaurant-data.ts — mirrors
// how app/reviews/page.tsx was rewired to getApprovedReviews() in Phase 7
// Unit 4 and app/menu/page.tsx was rewired to getMenuItems() earlier.
export const revalidate = 3600

// Coupons and combo bundles below have no backing Prisma model (there is
// no Coupon or Combo table in prisma/schema.prisma) — they remain
// hardcoded editorial content, same as before this unit. Introducing
// schema for them is out of scope for "Public Offers Database Wiring"
// per CURRENT_PROJECT_STATE.md §15/§20, which scopes this unit to the
// `Offer` table specifically.
const coupons: Coupon[] = [
  {
    code: 'WELCOME15',
    title: 'First Visit',
    description: 'Enjoy 15% off your first à la carte dinner with us.',
    discount: '15%',
  },
  {
    code: 'WINE2FOR1',
    title: 'Cellar Night',
    description: 'Two-for-one on selected wines by the glass, Tuesdays.',
    discount: '2·1',
  },
  {
    code: 'SWEET10',
    title: 'Dessert on Us',
    description: 'A complimentary signature dessert on orders over $150.',
    discount: 'Free',
  },
]

const combos = [
  {
    title: 'Romantic Duo',
    items: ['Two starters', 'Two mains', 'Shared dessert', 'A bottle of wine'],
    price: 165,
    note: 'Perfect for date night',
  },
  {
    title: 'Family Feast',
    items: ['Four starters', 'Four mains', 'Two desserts', 'Sparkling water'],
    price: 320,
    note: 'Serves four guests',
  },
  {
    title: 'Business Lunch',
    items: ['Soup or salad', 'Main course', 'Coffee & petit fours'],
    price: 55,
    note: 'Per person, weekdays',
  },
]

/** Days between now and a future date, rounded up, minimum 1 — feeds the Countdown. */
function daysUntil(target: Date): number {
  const diffMs = target.getTime() - Date.now()
  return Math.max(1, Math.ceil(diffMs / 86_400_000))
}

export default async function OffersPage() {
  const offers = await getOffers()

  const featured = offers.find((o) => o.isFeatured) ?? offers[0]
  const rest = offers.filter((o) => o.id !== featured?.id)
  // Same presentational split as before this unit (first two "weekend",
  // remainder "festival") — purely a display grouping, since Offer has
  // no category/season field in the schema to group by instead.
  const weekendOffers = rest.slice(0, 2)
  const festivalOffers = rest.slice(2)

  return (
    <>
      <PageHero
        eyebrow="Offers"
        title="Curated Indulgences"
        description="Seasonal promotions, exclusive coupons and combo experiences crafted to be savoured."
        image="/images/hero-signature.png"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Offers' }]}
      />

      {/* Featured offer with countdown */}
      {featured && (
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <Reveal className="relative overflow-hidden rounded-lg border border-gold/30">
              <Image
                src={featured.imageUrl || '/placeholder.svg'}
                alt={featured.title}
                fill
                sizes="100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/70" />
              <div className="relative z-10 flex flex-col items-start gap-6 p-8 md:p-14 lg:max-w-2xl">
                {featured.tag && (
                  <span className="flex items-center gap-2 rounded-sm bg-gold px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-primary-foreground">
                    <Sparkles className="size-3.5" />
                    {featured.tag}
                  </span>
                )}
                <h2 className="text-balance font-[family-name:var(--font-heading)] text-4xl font-medium leading-tight text-background md:text-5xl">
                  {featured.title}
                </h2>
                <p className="text-pretty leading-relaxed text-background/80">
                  {featured.description} {featured.detail}
                </p>
                {featured.validTo && (
                  <div className="flex flex-col gap-3">
                    <span className="text-xs uppercase tracking-luxe text-background/60">
                      Offer ends in
                    </span>
                    <Countdown daysFromNow={daysUntil(featured.validTo)} />
                  </div>
                )}
                <LuxeButton href="/reservation" size="lg">
                  Reserve With Code {featured.code}
                </LuxeButton>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Weekend offers */}
      {weekendOffers.length > 0 && (
        <section className="bg-card py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <SectionHeading
              eyebrow="Weekend"
              title="Weekend Offers"
              description="Make the most of your Fridays through Sundays with these limited specials."
            />
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              {weekendOffers.map((offer, i) => (
                <Reveal key={offer.id} delay={i * 0.1}>
                  <OfferCard offer={offer} className="h-full" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Festival offers */}
      {festivalOffers.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <SectionHeading
              eyebrow="Seasonal"
              title="Festival Offers"
              description="Celebrate the season with bespoke menus and group experiences."
            />
            <div className="mt-14 grid gap-6 md:grid-cols-2">
              {festivalOffers.map((offer, i) => (
                <Reveal key={offer.id} delay={i * 0.1}>
                  <OfferCard offer={offer} className="h-full" />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Coupons */}
      <section className="bg-card py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <SectionHeading
            eyebrow="Coupons"
            title="Redeemable Codes"
            description="Copy a code and present it when you reserve or order online."
          />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {coupons.map((coupon, i) => (
              <Reveal key={coupon.code} delay={i * 0.1}>
                <CouponCard coupon={coupon} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Combo offers */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <SectionHeading
            eyebrow="Combos"
            title="Combo Experiences"
            description="Thoughtfully paired courses at a value crafted for sharing."
          />
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {combos.map((combo, i) => (
              <Reveal key={combo.title} delay={i * 0.1}>
                <article className="flex h-full flex-col gap-5 rounded-md border border-border bg-card p-7">
                  <div className="flex items-center justify-between">
                    <UtensilsCrossed className="size-6 text-gold" />
                    <span className="font-[family-name:var(--font-heading)] text-3xl font-semibold text-gold tabular-nums">
                      ${combo.price}
                    </span>
                  </div>
                  <h3 className="font-[family-name:var(--font-heading)] text-2xl text-card-foreground">
                    {combo.title}
                  </h3>
                  <ul className="flex flex-1 flex-col gap-2 text-sm text-muted-foreground">
                    {combo.items.map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <span className="size-1.5 rounded-full bg-gold" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs uppercase tracking-luxe text-muted-foreground/80">
                    {combo.note}
                  </p>
                  <LuxeButton href="/reservation" variant="outline" size="sm">
                    Book This Combo
                  </LuxeButton>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
