'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { navLinks, restaurant } from '@/lib/restaurant-data'
import { LuxeButton } from '@/components/ui/luxe-button'
import { useCart } from '@/components/cart/cart-context'
import { CartDrawer } from '@/components/cart/cart-drawer'

export function SiteHeader() {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { count, openCart } = useCart()

  const isHome = pathname === '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const solid = scrolled || !isHome || mobileOpen

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500',
          solid
            ? 'border-b border-border/60 bg-background/90 backdrop-blur-md'
            : 'bg-gradient-to-b from-black/60 to-transparent',
        )}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 md:px-8">
          <Link href="/" className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-heading)] text-2xl font-semibold tracking-wide text-foreground">
              {restaurant.name}
            </span>
            <span className="text-[0.6rem] uppercase tracking-luxe text-gold">
              Fine Dining
            </span>
          </Link>

          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => {
              const active =
                link.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'relative text-sm tracking-wide transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-gold after:transition-all after:duration-300',
                    active
                      ? 'text-gold after:w-full'
                      : 'text-foreground/80 hover:text-gold after:w-0 hover:after:w-full',
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2 md:gap-3">
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open cart, ${count} items`}
              className="relative flex size-10 items-center justify-center rounded-sm text-foreground/90 transition-colors hover:text-gold"
            >
              <ShoppingBag className="size-5" />
              {count > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-gold text-[0.65rem] font-semibold text-primary-foreground">
                  {count}
                </span>
              ) : null}
            </button>

            <LuxeButton href="/reservation" size="sm" className="hidden sm:inline-flex">
              Reserve
            </LuxeButton>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="flex size-10 items-center justify-center rounded-sm text-foreground lg:hidden"
            >
              {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile navigation overlay */}
      <div
        className={cn(
          'fixed inset-0 z-40 flex flex-col bg-background/98 backdrop-blur-md transition-all duration-500 lg:hidden',
          mobileOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0',
        )}
      >
        <nav className="mt-20 flex flex-col gap-1 px-6 pt-10">
          {navLinks.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              className="border-b border-border/40 py-4 font-[family-name:var(--font-heading)] text-2xl text-foreground transition-colors hover:text-gold"
              style={{ transitionDelay: `${i * 30}ms` }}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-8 flex flex-col gap-3">
            <LuxeButton href="/reservation" size="lg">
              Reserve a Table
            </LuxeButton>
            <LuxeButton href="/order" variant="outline" size="lg">
              Order Online
            </LuxeButton>
          </div>
        </nav>
      </div>

      <CartDrawer />
    </>
  )
}
