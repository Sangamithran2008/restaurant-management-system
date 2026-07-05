import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Jost } from 'next/font/google'
import './globals.css'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { CartProvider } from '@/components/cart/cart-context'

const cormorant = Cormorant_Garamond({
  variable: '--font-cormorant',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
})

const jost = Jost({
  variable: '--font-jost',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
})

export const metadata: Metadata = {
  title: {
    default: 'Maison Doré — Fine Dining & Contemporary Cuisine',
    template: '%s | Maison Doré',
  },
  description:
    'Maison Doré is a premium fine-dining destination offering contemporary cuisine, curated wines, and an unforgettable atmosphere. Reserve a table or order online.',
  keywords: [
    'fine dining',
    'luxury restaurant',
    'reservations',
    'contemporary cuisine',
    'private dining',
    'Maison Doré',
  ],
  generator: 'v0.app',
}

export const viewport: Viewport = {
  themeColor: '#1a1a17',
  colorScheme: 'dark',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jost.variable} bg-background`}
    >
      <body className="font-sans antialiased">
        <CartProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </CartProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
