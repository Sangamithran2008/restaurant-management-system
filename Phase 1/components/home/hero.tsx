import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import { restaurant } from '@/lib/restaurant-data'
import { LuxeButton } from '@/components/ui/luxe-button'

export function Hero() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden">
      <Image
        src="/images/hero-signature.png"
        alt="Signature plated dish at Maison Doré"
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-background" />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center px-4 text-center">
        <span className="gold-rule text-xs uppercase tracking-luxe text-gold">
          Est. 2009 · New York
        </span>
        <h1 className="mt-6 text-balance font-[family-name:var(--font-heading)] text-5xl font-medium leading-[1.05] text-background md:text-7xl lg:text-8xl">
          {restaurant.name}
        </h1>
        <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-background/85 md:text-xl">
          {restaurant.tagline}. A contemporary fine-dining experience crafted
          from the season&apos;s finest ingredients.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <LuxeButton href="/reservation" size="lg">
            Reserve a Table
          </LuxeButton>
          <LuxeButton href="/order" variant="outline" size="lg">
            Order Online
          </LuxeButton>
        </div>
        <LuxeButton
          href="/menu"
          variant="ghost"
          size="sm"
          className="mt-4 text-background/70 hover:text-gold"
        >
          View the Menu
        </LuxeButton>
      </div>

      <div className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-background/60">
        <ChevronDown className="size-6 animate-bounce" />
      </div>
    </section>
  )
}
