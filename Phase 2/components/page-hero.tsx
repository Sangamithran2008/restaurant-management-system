import Image from 'next/image'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type Crumb = { label: string; href?: string }

type PageHeroProps = {
  eyebrow?: string
  title: string
  description?: string
  image?: string
  crumbs?: Crumb[]
  className?: string
}

/**
 * Reusable inner-page banner. Mirrors the home hero's luxury language
 * (full-bleed image, dark overlay, gold eyebrow, serif display title)
 * while clearing the fixed site header.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  image = '/images/interior-dining.png',
  crumbs,
  className,
}: PageHeroProps) {
  return (
    <section
      className={cn(
        'relative flex min-h-[52vh] items-center justify-center overflow-hidden pt-20',
        className,
      )}
    >
      <Image
        src={image || '/placeholder.svg'}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/60 to-background" />

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center">
        {eyebrow ? (
          <span className="gold-rule text-xs uppercase tracking-luxe text-gold">
            {eyebrow}
          </span>
        ) : null}
        <h1 className="mt-6 text-balance font-[family-name:var(--font-heading)] text-4xl font-medium leading-[1.08] text-background md:text-6xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-5 max-w-xl text-pretty leading-relaxed text-background/80 md:text-lg">
            {description}
          </p>
        ) : null}

        {crumbs && crumbs.length > 0 ? (
          <nav
            aria-label="Breadcrumb"
            className="mt-8 flex items-center gap-2 text-xs uppercase tracking-luxe text-background/60"
          >
            {crumbs.map((crumb, i) => {
              const last = i === crumbs.length - 1
              return (
                <span key={crumb.label} className="flex items-center gap-2">
                  {crumb.href && !last ? (
                    <Link
                      href={crumb.href}
                      className="transition-colors hover:text-gold"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={last ? 'text-gold' : undefined}>
                      {crumb.label}
                    </span>
                  )}
                  {!last ? <ChevronRight className="size-3" /> : null}
                </span>
              )
            })}
          </nav>
        ) : null}
      </div>
    </section>
  )
}
