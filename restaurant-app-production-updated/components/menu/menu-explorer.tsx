'use client'

import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, UtensilsCrossed, X } from 'lucide-react'
import type { MenuCategoryOption, MenuListItem } from '@/lib/menu/queries'
import { DishCard } from '@/components/dish-card'
import { cn } from '@/lib/utils'

type Filter = 'All' | string // 'All', or a MenuCategoryOption.slug
type Diet = 'all' | 'veg' | 'non-veg'

type MenuExplorerProps = {
  categories: MenuCategoryOption[]
  items: MenuListItem[]
}

export function MenuExplorer({ categories, items }: MenuExplorerProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState<Filter>('All')
  const [diet, setDiet] = useState<Diet>('all')

  const filters = useMemo(
    () => [
      { slug: 'All' as Filter, label: 'All' },
      ...categories.map((c) => ({ slug: c.slug as Filter, label: c.name })),
    ],
    [categories],
  )

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      const matchesCategory = active === 'All' || item.category.slug === active
      const matchesDiet =
        diet === 'all' ||
        (diet === 'veg' && item.isVeg) ||
        (diet === 'non-veg' && !item.isVeg)
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      return matchesCategory && matchesDiet && matchesQuery
    })
  }, [items, query, active, diet])

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      {/* Search + diet toggles */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full items-center gap-2 rounded-sm border border-border bg-card px-4 focus-within:border-gold lg:max-w-md">
          <Search className="size-4 shrink-0 text-gold" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search dishes, ingredients, tags..."
            aria-label="Search the menu"
            className="h-12 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="text-muted-foreground transition-colors hover:text-gold"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>

        <div
          role="group"
          aria-label="Filter by dietary preference"
          className="flex items-center gap-1 self-start rounded-sm border border-border bg-card p-1"
        >
          {(
            [
              { key: 'all', label: 'All' },
              { key: 'veg', label: 'Veg' },
              { key: 'non-veg', label: 'Non-Veg' },
            ] as { key: Diet; label: string }[]
          ).map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setDiet(option.key)}
              aria-pressed={diet === option.key}
              className={cn(
                'rounded-sm px-4 py-2 text-xs font-medium uppercase tracking-luxe transition-colors',
                diet === option.key
                  ? 'bg-gold text-primary-foreground'
                  : 'text-muted-foreground hover:text-gold',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category filters */}
      <div className="mt-8 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.slug}
            type="button"
            onClick={() => setActive(filter.slug)}
            aria-pressed={active === filter.slug}
            className={cn(
              'rounded-sm border px-5 py-2.5 text-xs font-medium uppercase tracking-luxe transition-all duration-300',
              active === filter.slug
                ? 'border-gold bg-gold text-primary-foreground'
                : 'border-border text-muted-foreground hover:border-gold/60 hover:text-gold',
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        Showing {results.length} {results.length === 1 ? 'dish' : 'dishes'}
      </p>

      {/* Grid */}
      {results.length > 0 ? (
        <motion.div
          layout
          className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {results.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <DishCard item={item} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="mt-16 flex flex-col items-center gap-4 rounded-md border border-dashed border-border py-20 text-center">
          <UtensilsCrossed className="size-10 text-muted-foreground/50" />
          <p className="text-muted-foreground">
            No dishes match your search. Try a different term or category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setActive('All')
              setDiet('all')
            }}
            className="text-sm uppercase tracking-luxe text-gold transition-colors hover:text-[var(--gold-soft)]"
          >
            Reset filters
          </button>
        </div>
      )}
    </div>
  )
}
