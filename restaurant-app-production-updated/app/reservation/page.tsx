import type { Metadata } from 'next'
import { Clock, MapPin, Phone } from 'lucide-react'
import { PageHero } from '@/components/page-hero'
import { ReservationForm } from '@/components/reservation/reservation-form'
import { Reveal } from '@/components/motion/reveal'
import { restaurant } from '@/lib/restaurant-data'

export const metadata: Metadata = {
  title: 'Reservations',
  description:
    'Reserve your table at Maison Doré. Request a date, time and party size and our maître d’ will confirm your fine-dining experience.',
}

export default function ReservationPage() {
  return (
    <>
      <PageHero
        eyebrow="Reservations"
        title="Reserve Your Table"
        description="Secure an evening of contemporary cuisine and quiet luxury. We look forward to hosting you."
        image="/images/ambience-table.png"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Reservation' }]}
      />

      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 md:px-8 lg:grid-cols-[1fr_1.6fr]">
          <Reveal className="flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <span className="gold-rule text-xs uppercase tracking-luxe text-gold">
                Plan Your Visit
              </span>
              <h2 className="text-balance text-3xl font-medium leading-tight text-foreground md:text-4xl">
                An Evening to Remember
              </h2>
              <p className="text-pretty leading-relaxed text-muted-foreground">
                Every reservation is thoughtfully prepared. Tell us the details
                and any special requests, and our team will craft an experience
                tailored to your occasion.
              </p>
            </div>

            <ul className="flex flex-col gap-5">
              <li className="flex gap-4">
                <MapPin className="size-5 shrink-0 text-gold" />
                <div>
                  <p className="text-sm font-medium text-foreground">Location</p>
                  <p className="text-sm text-muted-foreground">
                    {restaurant.address}
                  </p>
                </div>
              </li>
              <li className="flex gap-4">
                <Phone className="size-5 shrink-0 text-gold" />
                <div>
                  <p className="text-sm font-medium text-foreground">Call Us</p>
                  <a
                    href={`tel:${restaurant.phone.replace(/[^0-9+]/g, '')}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-gold"
                  >
                    {restaurant.phone}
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
          </Reveal>

          <Reveal delay={0.1}>
            <ReservationForm />
          </Reveal>
        </div>
      </section>
    </>
  )
}
