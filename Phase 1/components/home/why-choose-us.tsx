import { ChefHat, Leaf, Sparkles, Wine, type LucideIcon } from 'lucide-react'
import { SectionHeading } from '@/components/section-heading'
import { whyChooseUs } from '@/lib/restaurant-data'

const icons: Record<string, LucideIcon> = {
  Leaf,
  ChefHat,
  Wine,
  Sparkles,
}

export function WhyChooseUs() {
  return (
    <section className="bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          eyebrow="Why Maison Doré"
          title="An Experience Beyond the Plate"
          description="Every detail — from sourcing to service — is considered in pursuit of a perfect evening."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {whyChooseUs.map((feature) => {
            const Icon = icons[feature.icon] ?? Sparkles
            return (
              <div
                key={feature.title}
                className="group flex flex-col items-center gap-4 rounded-md border border-border bg-card p-8 text-center transition-colors duration-300 hover:border-gold/50"
              >
                <div className="flex size-14 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors duration-300 group-hover:bg-gold group-hover:text-primary-foreground">
                  <Icon className="size-6" />
                </div>
                <h3 className="font-[family-name:var(--font-heading)] text-xl text-card-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
