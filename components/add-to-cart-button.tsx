'use client'

import { Plus } from 'lucide-react'
import type { MenuListItem } from '@/lib/menu/queries'
import { useCart } from '@/components/cart/cart-context'

// app/menu/[slug]/page.tsx stays a Server Component (needed for ISR and the
// JSON-LD block), so the actual onClick handler needs its own small client
// island. dish-card.tsx doesn't need this — it's already 'use client' and
// calls useCart() directly.
export function AddToCartButton({ item }: { item: MenuListItem }) {
  const { addItem } = useCart()

  return (
    <button
      type="button"
      onClick={() => addItem(item)}
      className="flex h-13 w-fit items-center justify-center gap-2 rounded-sm border border-gold/50 px-9 text-[0.8rem] font-medium uppercase tracking-luxe text-gold transition-all duration-300 hover:bg-gold hover:text-primary-foreground"
    >
      <Plus className="size-4" />
      Add to Cart
    </button>
  )
}
