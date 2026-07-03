'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCart } from '@/components/cart/cart-context'
import { LuxeButton } from '@/components/ui/luxe-button'

export function CartDrawer() {
  const {
    isOpen,
    closeCart,
    lines,
    subtotal,
    updateQuantity,
    removeItem,
    count,
  } = useCart()

  return (
    <>
      <div
        onClick={closeCart}
        aria-hidden
        className={cn(
          'fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm transition-opacity duration-300',
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />
      <aside
        role="dialog"
        aria-label="Shopping cart"
        aria-modal="true"
        className={cn(
          'fixed inset-y-0 right-0 z-[70] flex w-full max-w-md flex-col border-l border-border bg-card shadow-2xl transition-transform duration-400 ease-out',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div className="flex items-center gap-2">
            <ShoppingBag className="size-5 text-gold" />
            <h2 className="text-lg tracking-wide text-card-foreground">
              Your Order{' '}
              <span className="text-muted-foreground">({count})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="flex size-9 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:text-gold"
          >
            <X className="size-5" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <ShoppingBag className="size-10 text-muted-foreground/50" />
            <p className="text-muted-foreground">Your cart is empty.</p>
            <LuxeButton href="/order" variant="outline" size="sm" onClick={closeCart}>
              Browse Menu
            </LuxeButton>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <ul className="flex flex-col divide-y divide-border">
                {lines.map((line) => (
                  <li key={line.id} className="flex gap-4 py-4">
                    <div className="relative size-20 shrink-0 overflow-hidden rounded-sm">
                      <Image
                        src={line.image || '/placeholder.svg'}
                        alt={line.name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium leading-tight text-card-foreground">
                          {line.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeItem(line.id)}
                          aria-label={`Remove ${line.name}`}
                          className="text-muted-foreground transition-colors hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(line.id, line.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                            className="flex size-7 items-center justify-center rounded-sm border border-border text-foreground transition-colors hover:border-gold hover:text-gold"
                          >
                            <Minus className="size-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm tabular-nums">
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(line.id, line.quantity + 1)
                            }
                            aria-label="Increase quantity"
                            className="flex size-7 items-center justify-center rounded-sm border border-border text-foreground transition-colors hover:border-gold hover:text-gold"
                          >
                            <Plus className="size-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-medium text-gold tabular-nums">
                          ${(line.price * line.quantity).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-border px-6 py-5">
              <div className="mb-1 flex items-center justify-between text-sm text-muted-foreground">
                <span>Subtotal</span>
                <span className="tabular-nums">${subtotal.toFixed(2)}</span>
              </div>
              <p className="mb-4 text-xs text-muted-foreground/70">
                Taxes and delivery calculated at checkout.
              </p>
              <LuxeButton
                href="/order"
                className="w-full"
                size="lg"
                onClick={closeCart}
              >
                Proceed to Checkout
              </LuxeButton>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
