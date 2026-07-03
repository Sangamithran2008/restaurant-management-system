import { DishCard } from '@/components/dish-card'
import { SectionHeading } from '@/components/section-heading'
import { menuItems, specialsIds } from '@/lib/restaurant-data'

export function TodaysSpecials() {
  const specials = specialsIds
    .map((id) => menuItems.find((m) => m.id === id))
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
