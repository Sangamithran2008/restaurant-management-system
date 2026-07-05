import type { Metadata } from 'next'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { PageHero } from '@/components/page-hero'
import { SectionHeading } from '@/components/section-heading'
import { ContactForm } from '@/components/contact/contact-form'
import { Reveal } from '@/components/motion/reveal'
import {
  FacebookIcon,
  InstagramIcon,
  XIcon,
  YoutubeIcon,
} from '@/components/social-icons'
import { restaurant } from '@/lib/restaurant-data'

export const metadata: Metadata = {
  title: 'Contact',
  description:
    'Get in touch with Maison Doré. Find our location, phone, WhatsApp, email, opening hours, or send us a message.',
}

const socials = [
  { icon: InstagramIcon, href: restaurant.social.instagram, label: 'Instagram' },
  { icon: FacebookIcon, href: restaurant.social.facebook, label: 'Facebook' },
  { icon: XIcon, href: restaurant.social.twitter, label: 'X' },
  { icon: YoutubeIcon, href: restaurant.social.youtube, label: 'YouTube' },
]

export default function ContactPage() {
  const telHref = `tel:${restaurant.phone.replace(/[^0-9+]/g, '')}`
  const waHref = `https://wa.me/${restaurant.whatsapp}`
  const mapsQuery = encodeURIComponent(restaurant.address)

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Get in Touch"
        description="Reservations, private events, or a simple hello — we would love to hear from you."
        image="/images/gallery-exterior.png"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
      />

      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 md:px-8 lg:grid-cols-2">
          {/* Details */}
          <Reveal className="flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <span className="gold-rule text-xs uppercase tracking-luxe text-gold">
                Visit &amp; Connect
              </span>
              <h2 className="text-balance text-3xl font-medium leading-tight text-foreground md:text-4xl">
                We&apos;re Here to Help
              </h2>
            </div>

            <ul className="flex flex-col gap-6">
              <li className="flex gap-4">
                <MapPin className="size-5 shrink-0 text-gold" />
                <div>
                  <p className="text-sm font-medium text-foreground">Address</p>
                  <p className="text-sm text-muted-foreground">
                    {restaurant.address}
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <Phone className="size-5 shrink-0 text-gold" />
                <div>
                  <p className="text-sm font-medium text-foreground">Phone</p>
                  <a
                    href={telHref}
                    className="text-sm text-muted-foreground transition-colors hover:text-gold"
                  >
                    {restaurant.phone}
                  </a>
                </div>
              </li>
              <li className="flex gap-4">
                <MessageCircle className="size-5 shrink-0 text-gold" />
                <div>
                  <p className="text-sm font-medium text-foreground">WhatsApp</p>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-muted-foreground transition-colors hover:text-gold"
                  >
                    Message us on WhatsApp
                  </a>
                </div>
              </li>
              <li className="flex gap-4">
                <Mail className="size-5 shrink-0 text-gold" />
                <div>
                  <p className="text-sm font-medium text-foreground">Email</p>
                  <a
                    href={`mailto:${restaurant.email}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-gold"
                  >
                    {restaurant.email}
                  </a>
                </div>
              </li>
              <li className="flex gap-4">
                <Clock className="size-5 shrink-0 text-gold" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Opening Hours
                  </p>
                  <ul className="mt-1 flex flex-col gap-1 text-sm text-muted-foreground">
                    {restaurant.hours.map((h) => (
                      <li key={h.day}>
                        <span className="text-foreground/80">{h.day}:</span>{' '}
                        {h.time}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            </ul>

            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium text-foreground">Follow Us</p>
              <div className="flex items-center gap-3">
                {socials.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex size-10 items-center justify-center rounded-sm border border-border text-muted-foreground transition-colors hover:border-gold hover:text-gold"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Form */}
          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>

        {/* Map placeholder */}
        <div className="mx-auto mt-16 max-w-7xl px-4 md:px-8">
          <Reveal>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex h-80 items-center justify-center overflow-hidden rounded-md border border-border bg-secondary"
              aria-label="Open Maison Doré location in Google Maps"
            >
              <div
                className="absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              />
              <div className="relative z-10 flex flex-col items-center gap-3 text-center">
                <span className="flex size-14 items-center justify-center rounded-full border border-gold/50 bg-background/70 backdrop-blur-sm">
                  <MapPin className="size-6 text-gold" />
                </span>
                <p className="font-[family-name:var(--font-heading)] text-xl text-foreground">
                  {restaurant.name}
                </p>
                <p className="max-w-xs text-sm text-muted-foreground">
                  {restaurant.address}
                </p>
                <span className="text-xs uppercase tracking-luxe text-gold transition-colors group-hover:text-[var(--gold-soft)]">
                  Open in Google Maps
                </span>
              </div>
            </a>
          </Reveal>
        </div>
      </section>
    </>
  )
}
