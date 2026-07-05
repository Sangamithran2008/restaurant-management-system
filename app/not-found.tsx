import Image from 'next/image'
import { Home, UtensilsCrossed } from 'lucide-react'
import { LuxeButton } from '@/components/ui/luxe-button'

export default function NotFound() {
  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden pt-20">
      <Image
        src="/images/interior-dining.png"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/70 to-background" />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
        <span className="gold-rule text-xs uppercase tracking-luxe text-gold">
          Page Not Found
        </span>
        <p className="mt-8 font-[family-name:var(--font-heading)] text-8xl font-semibold leading-none text-gold md:text-9xl">
          404
        </p>
        <h1 className="mt-6 text-balance font-[family-name:var(--font-heading)] text-3xl font-medium leading-tight text-background md:text-4xl">
          This Table Isn&apos;t Set
        </h1>
        <p className="mt-5 max-w-md text-pretty leading-relaxed text-background/80">
          The page you are looking for may have been moved, renamed, or is no
          longer on the menu. Let us guide you back to your seat.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <LuxeButton href="/" size="lg">
            <Home className="size-4" />
            Back to Home
          </LuxeButton>
          <LuxeButton href="/menu" variant="outline" size="lg">
            <UtensilsCrossed className="size-4" />
            View the Menu
          </LuxeButton>
        </div>
      </div>
    </section>
  )
}
