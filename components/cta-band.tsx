import Image from 'next/image'
import { LuxeButton } from '@/components/ui/luxe-button'

export function CtaBand() {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <Image
        src="/images/ambience-table.png"
        alt="Elegant candlelit table setting"
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-black/70" />
      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 text-center">
        <span className="gold-rule text-xs uppercase tracking-luxe text-gold">
          Reserve Your Evening
        </span>
        <h2 className="mt-6 text-balance font-[family-name:var(--font-heading)] text-4xl font-medium leading-tight text-background md:text-5xl">
          An Unforgettable Table Awaits
        </h2>
        <p className="mt-5 max-w-xl text-pretty leading-relaxed text-background/80">
          Whether an intimate dinner for two or a celebration for many, let us
          craft an evening you will remember.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <LuxeButton href="/reservation" size="lg">
            Book a Table
          </LuxeButton>
          <LuxeButton href="/contact" variant="outline" size="lg">
            Private Events
          </LuxeButton>
        </div>
      </div>
    </section>
  )
}
