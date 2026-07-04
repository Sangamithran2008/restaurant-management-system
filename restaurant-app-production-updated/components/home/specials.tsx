import { DishCard } from '@/components/dish-card'
import { SectionHeading } from '@/components/section-heading'
import { getMenuItems } from '@/lib/menu/queries'
import { specialsIds } from '@/lib/restaurant-data'

// Same pattern as featured-dishes.tsx: specialsIds remains the editorial
// curation list in lib/restaurant-data.ts; only the dish records
// themselves now come live from the DB, matched by slug.
export async function TodaysSpecials() {
  const items = await getMenuItems()
  const specials = specialsIds
    .map((slug) => items.find((m) => m.slug === slug))
    .filter((m): m is NonNullable<typeof m> => Boolean(m))

  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          eyebrow="Today's Specials"
          title="Crafted for This Moment"
          description="A rotating selection our chefs are especially proud of tonight."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {specials.map((item) => (
            <DishCard key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  )
}
