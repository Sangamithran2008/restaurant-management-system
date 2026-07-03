import { DishCard } from '@/components/dish-card'
import { SectionHeading } from '@/components/section-heading'
import { LuxeButton } from '@/components/ui/luxe-button'
import { menuItems, featuredIds } from '@/lib/restaurant-data'

export function FeaturedDishes() {
  const featured = featuredIds
    .map((id) => menuItems.find((m) => m.id === id))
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
