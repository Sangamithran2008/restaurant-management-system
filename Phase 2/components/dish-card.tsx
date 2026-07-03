'use client'

import Image from 'next/image'
import { Flame, Plus, Star } from 'lucide-react'
import type { MenuItem } from '@/lib/restaurant-data'
import { cn } from '@/lib/utils'
import { useCart } from '@/components/cart/cart-context'

function VegBadge({ veg }: { veg: boolean }) {
  return (
    <span
      title={veg ? 'Vegetarian' : 'Non-Vegetarian'}
      aria-label={veg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={cn(
        'flex size-4 items-center justify-center border',
        veg ? 'border-emerald-500' : 'border-red-500',
      )}
    >
      <span
        className={cn(
          'size-2 rounded-full',
          veg ? 'bg-emerald-500' : 'bg-red-500',
        )}
      />
    </span>
  )
}

function SpiceLevel({ level }: { level: number }) {
  if (level <= 0) return null
  return (
    <span className="flex items-center gap-0.5" title={`Spice level ${level}`}>
      {Array.from({ length: level }).map((_, i) => (
        <Flame key={i} className="size-3.5 text-red-500" />
      ))}
    </span>
  )
}

export function DishCard({ item }: { item: MenuItem }) {
  const { addItem } = useCart()

  return (
    <article className="group flex flex-col overflow-hidden rounded-md border border-border bg-card transition-all duration-300 hover:border-gold/50 hover:shadow-lg hover:shadow-black/30">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={item.image || '/placeholder.svg'}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          {item.popular ? (
            <span className="flex items-center gap-1 rounded-sm bg-gold px-2 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-primary-foreground">
              <Star className="size-3 fill-current" />
              Popular
            </span>
          ) : null}
        </div>
        <div className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-sm bg-background/80 backdrop-blur-sm">
          <VegBadge veg={item.veg} />
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-[family-name:var(--font-heading)] text-xl leading-tight text-card-foreground">
            {item.name}
          </h3>
          <span className="shrink-0 font-[family-name:var(--font-heading)] text-xl font-semibold text-gold tabular-nums">
            ${item.price}
          </span>
        </div>
        <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <SpiceLevel level={item.spice} />
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-sm border border-border px-2 py-0.5 text-[0.65rem] uppercase tracking-wide text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>

        <button
          type="button"
          onClick={() => addItem(item)}
          className="mt-2 flex h-11 items-center justify-center gap-2 rounded-sm border border-gold/50 text-xs font-medium uppercase tracking-luxe text-gold transition-all duration-300 hover:bg-gold hover:text-primary-foreground"
        >
          <Plus className="size-4" />
          Add to Cart
        </button>
      </div>
    </article>
  )
}
