import { DishCard } from '@/components/dish-card'
import { SectionHeading } from '@/components/section-heading'
import { LuxeButton } from '@/components/ui/luxe-button'
import { getMenuItems } from '@/lib/menu/queries'
import { featuredIds } from '@/lib/restaurant-data'

// featuredIds stays defined in lib/restaurant-data.ts as the curation list
// (which dishes to feature, and in what order) — that's editorial content,
// not menu data, and is out of scope for this unit. What changed is where
// the actual dish records come from: DB slugs match the old static ids
// 1:1 (prisma/seed.ts seeds MenuItem.slug from the old item.id), so the
// existing curation list keeps working unmodified.
export async function FeaturedDishes() {
  const items = await getMenuItems()
  const featured = featuredIds
    .map((slug) => items.find((m) => m.slug === slug))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))

  return (
    <section className="bg-card py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          eyebrow="Signature Plates"
          title="Featured Dishes"
          description="The dishes our guests return for, season after season."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((item) => (
            <DishCard key={item.id} item={item} />
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <LuxeButton href="/menu" variant="outline" size="lg">
            Explore Full Menu
          </LuxeButton>
        </div>
      </div>
    </section>
  )
}
