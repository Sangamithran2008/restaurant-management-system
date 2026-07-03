import Image from 'next/image'
import { chefs } from '@/lib/restaurant-data'
import { LuxeButton } from '@/components/ui/luxe-button'

export function ChefSpotlight() {
  const chef = chefs[0]

  return (
    <section className="relative overflow-hidden bg-card py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-8 lg:grid-cols-2">
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-md">
            <Image
              src={chef.image || '/placeholder.svg'}
              alt={chef.name}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -right-2 hidden rounded-md border border-gold/40 bg-background px-6 py-4 text-center shadow-lg sm:block md:-right-6">
            <p className="font-[family-name:var(--font-heading)] text-3xl font-semibold text-gold">
              25+
            </p>
            <p className="text-xs uppercase tracking-luxe text-muted-foreground">
              Years of Craft
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <span className="gold-rule text-xs uppercase tracking-luxe text-gold">
            Chef Spotlight
          </span>
          <h2 className="text-balance text-4xl font-medium leading-tight text-card-foreground md:text-5xl">
            Meet {chef.name}
          </h2>
          <p className="text-sm uppercase tracking-luxe text-gold">
            {chef.role}
          </p>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            {chef.bio}
          </p>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            His philosophy is simple: honor the ingredient, respect the guest,
            and let each plate speak with quiet confidence. The result is a menu
            that feels both daring and deeply comforting.
          </p>
          <div>
            <LuxeButton href="/about" variant="outline">
              Our Story
            </LuxeButton>
          </div>
        </div>
      </div>
    </section>
  )
}
