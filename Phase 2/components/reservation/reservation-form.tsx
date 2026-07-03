'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarCheck,
  CalendarDays,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  User,
  Users,
} from 'lucide-react'
import { LuxeButton } from '@/components/ui/luxe-button'
import { restaurant } from '@/lib/restaurant-data'

const timeSlots = [
  '5:00 PM',
  '5:30 PM',
  '6:00 PM',
  '6:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
  '9:00 PM',
  '9:30 PM',
]

const fieldClass =
  'h-12 w-full rounded-sm border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-gold'

function Label({
  htmlFor,
  children,
}: {
  htmlFor: string
  children: React.ReactNode
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="flex items-center gap-2 text-xs uppercase tracking-luxe text-muted-foreground"
    >
      {children}
    </label>
  )
}

export function ReservationForm() {
  const [submitted, setSubmitted] = useState(false)
  const [details, setDetails] = useState({ name: '', guests: '2', date: '', time: '' })

  const today = new Date().toISOString().split('T')[0]

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setDetails({
      name: String(data.get('name') || ''),
      guests: String(data.get('guests') || '2'),
      date: String(data.get('date') || ''),
      time: String(data.get('time') || ''),
    })
    setSubmitted(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <AnimatePresence mode="wait">
      {submitted ? (
        <motion.div
          key="success"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center gap-6 rounded-md border border-gold/40 bg-card p-10 text-center md:p-14"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
            className="flex size-20 items-center justify-center rounded-full border border-gold/50 bg-gold/10"
          >
            <CalendarCheck className="size-9 text-gold" />
          </motion.div>
          <h3 className="font-[family-name:var(--font-heading)] text-3xl text-card-foreground">
            Reservation Requested
          </h3>
          <p className="max-w-md text-pretty leading-relaxed text-muted-foreground">
            Thank you{details.name ? `, ${details.name}` : ''}. We&apos;ve
            received your request for{' '}
            <span className="text-gold">{details.guests}</span> guest
            {details.guests === '1' ? '' : 's'}
            {details.date ? (
              <>
                {' '}
                on <span className="text-gold">{details.date}</span>
              </>
            ) : null}
            {details.time ? (
              <>
                {' '}
                at <span className="text-gold">{details.time}</span>
              </>
            ) : null}
            . Our maître d&apos; will call you shortly to confirm.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <LuxeButton onClick={() => setSubmitted(false)} variant="outline">
              Make Another Request
            </LuxeButton>
            <LuxeButton href="/menu">Explore the Menu</LuxeButton>
          </div>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onSubmit={handleSubmit}
          className="rounded-md border border-border bg-card p-6 md:p-10"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">
                <User className="size-3.5 text-gold" /> Full Name
              </Label>
              <input
                id="name"
                name="name"
                required
                autoComplete="name"
                placeholder="Jane Doe"
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="phone">
                <Phone className="size-3.5 text-gold" /> Phone
              </Label>
              <input
                id="phone"
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                placeholder={restaurant.phone}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="email">
                <Mail className="size-3.5 text-gold" /> Email
              </Label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="guests">
                <Users className="size-3.5 text-gold" /> Guests
              </Label>
              <select
                id="guests"
                name="guests"
                defaultValue="2"
                className={fieldClass}
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <option key={i + 1} value={String(i + 1)}>
                    {i + 1} {i === 0 ? 'guest' : 'guests'}
                  </option>
                ))}
                <option value="12+">12+ (private dining)</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="date">
                <CalendarDays className="size-3.5 text-gold" /> Date
              </Label>
              <input
                id="date"
                name="date"
                type="date"
                required
                min={today}
                className={fieldClass}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="time">
                <Clock className="size-3.5 text-gold" /> Time
              </Label>
              <select id="time" name="time" required defaultValue="" className={fieldClass}>
                <option value="" disabled>
                  Select a time
                </option>
                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2 md:col-span-2">
              <Label htmlFor="request">
                <MessageSquare className="size-3.5 text-gold" /> Special Request
              </Label>
              <textarea
                id="request"
                name="request"
                rows={4}
                placeholder="Allergies, seating preference, special occasion..."
                className="w-full rounded-sm border border-border bg-background px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-gold"
              />
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center gap-4">
            <LuxeButton type="submit" size="lg" className="w-full sm:w-auto">
              Request Reservation
            </LuxeButton>
            <p className="text-center text-xs text-muted-foreground">
              We&apos;ll confirm your table by phone. For parties over 12,
              please call us directly.
            </p>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  )
}
