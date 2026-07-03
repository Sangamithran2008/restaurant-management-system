import Link from 'next/link'
import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { navLinks, restaurant } from '@/lib/restaurant-data'
import { NewsletterForm } from '@/components/newsletter-form'
import {
  FacebookIcon,
  InstagramIcon,
  XIcon,
  YoutubeIcon,
} from '@/components/social-icons'

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:px-8 lg:grid-cols-4">
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex flex-col leading-none">
            <span className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-card-foreground">
              {restaurant.name}
            </span>
            <span className="text-[0.6rem] uppercase tracking-luxe text-gold">
              Fine Dining
            </span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            {restaurant.description}
          </p>
          <div className="mt-2 flex items-center gap-3">
            {[
              { icon: InstagramIcon, href: restaurant.social.instagram, label: 'Instagram' },
              { icon: FacebookIcon, href: restaurant.social.facebook, label: 'Facebook' },
              { icon: XIcon, href: restaurant.social.twitter, label: 'X' },
              { icon: YoutubeIcon, href: restaurant.social.youtube, label: 'YouTube' },
            ].map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-9 items-center justify-center rounded-sm border border-border text-muted-foreground transition-colors hover:border-gold hover:text-gold"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-sm uppercase tracking-luxe text-gold">
            Quick Links
          </h3>
          <ul className="flex flex-col gap-2.5">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-gold"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/reservation"
                className="text-sm text-muted-foreground transition-colors hover:text-gold"
              >
                Reservations
              </Link>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-sm uppercase tracking-luxe text-gold">Visit Us</h3>
          <ul className="flex flex-col gap-3 text-sm text-muted-foreground">
            <li className="flex gap-3">
              <MapPin className="size-4 shrink-0 text-gold" />
              <span>{restaurant.address}</span>
            </li>
            <li className="flex gap-3">
              <Phone className="size-4 shrink-0 text-gold" />
              <a
                href={`tel:${restaurant.phone.replace(/[^0-9+]/g, '')}`}
                className="transition-colors hover:text-gold"
              >
                {restaurant.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="size-4 shrink-0 text-gold" />
              <a
                href={`mailto:${restaurant.email}`}
                className="transition-colors hover:text-gold"
              >
                {restaurant.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="size-4 shrink-0 text-gold" />
              <span>Mon–Sun · 5:00 PM – 11:00 PM</span>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-4">
          <h3 className="text-sm uppercase tracking-luxe text-gold">
            Newsletter
          </h3>
          <p className="text-sm text-muted-foreground">
            Join our list for seasonal menus, events, and exclusive offers.
          </p>
          <NewsletterForm />
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-muted-foreground md:flex-row md:px-8">
          <p>
            © {new Date().getFullYear()} {restaurant.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="transition-colors hover:text-gold">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-gold">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
