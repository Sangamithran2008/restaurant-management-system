import type { Metadata } from 'next'
import { PageHero } from '@/components/page-hero'
import { MenuExplorer } from '@/components/menu/menu-explorer'
import { CtaBand } from '@/components/cta-band'
import { getMenuCategories, getMenuItems } from '@/lib/menu/queries'

export const metadata: Metadata = {
  title: 'Menu',
  description:
    'Explore the Maison Doré menu — seasonal starters, mains, pasta & risotto, desserts and signature drinks. Filter by category, dietary preference, or search by ingredient.',
}

// Menu content changes infrequently (an admin editing it is a rare event,
// not a per-request one) — ISR matches this project's stated performance
// convention for public content pages, same treatment as the detail page.
export const revalidate = 3600

export default async function MenuPage() {
  const [categories, items] = await Promise.all([
    getMenuCategories(),
    getMenuItems(),
  ])

  return (
    <>
      <PageHero
        eyebrow="Our Kitchen"
        title="The Menu"
        description="A seasonal celebration of technique and the finest ingredients, plated with quiet luxury."
        image="/images/dish-wagyu.png"
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Menu' },
        ]}
      />
      <section className="py-20 md:py-28">
        <MenuExplorer categories={categories} items={items} />
      </section>
      <CtaBand />
    </>
  )
}
