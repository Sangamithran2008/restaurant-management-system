import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { PageHero } from '@/components/page-hero'
import { CtaBand } from '@/components/cta-band'
import { AddToCartButton } from '@/components/add-to-cart-button'
import { VegBadge, SpiceLevel } from '@/components/dish-card'
import { getMenuItemBySlug, getMenuItems } from '@/lib/menu/queries'

// Same ISR treatment as /menu — content changes infrequently.
export const revalidate = 3600

export async function generateStaticParams() {
  const items = await getMenuItems()
  return items.map((item) => ({ slug: item.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const item = await getMenuItemBySlug(slug)
  if (!item) return { title: 'Dish Not Found' }
  return {
    title: item.name,
    description: item.description,
  }
}

export default async function MenuItemDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const item = await getMenuItemBySlug(slug)
  // Enforced at the query layer (lib/menu/queries.ts), not just hidden in
  // the UI — an unavailable/deleted item's detail URL genuinely 404s
  // rather than silently rendering stale data.
  if (!item) notFound()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'MenuItem',
    name: item.name,
    description: item.description,
    ...(item.imageUrl ? { image: item.imageUrl } : {}),
    offers: {
      '@type': 'Offer',
      price: item.price.toFixed(2),
      priceCurrency: 'USD',
      availability: 'https://schema.org/InStock',
    },
  }

  return (
    <>
      <PageHero
        eyebrow={item.category.name}
        title={item.name}
        image={item.imageUrl ?? undefined}
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Menu', href: '/menu' },
          { label: item.name },
        ]}
      />

      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 md:grid-cols-2 md:px-8">
          <div className="relative aspect-[4/3] overflow-hidden rounded-md">
            <Image
              src={item.imageUrl || '/placeholder.svg'}
              alt={item.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>

          <div className="flex flex-col gap-6">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-[family-name:var(--font-heading)] text-3xl text-foreground">
                {item.name}
              </h2>
              <span className="shrink-0 font-[family-name:var(--font-heading)] text-2xl font-semibold text-gold tabular-nums">
                ${item.price.toFixed(2)}
              </span>
            </div>

            <p className="leading-relaxed text-muted-foreground">
              {item.description}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <VegBadge veg={item.isVeg} />
              <SpiceLevel level={item.spiceLevel} />
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-sm border border-border px-2 py-0.5 text-[0.65rem] uppercase tracking-wide text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>

            <AddToCartButton item={item} />

            <Link
              href="/menu"
              className="inline-flex w-fit items-center gap-1 text-xs uppercase tracking-luxe text-muted-foreground transition-colors hover:text-gold"
            >
              <ChevronRight className="size-3.5 rotate-180" />
              Back to Menu
            </Link>
          </div>
        </div>
      </section>

      <CtaBand />

      {/* eslint-disable-next-line react/no-danger -- standard Next.js pattern for injecting JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  )
}
