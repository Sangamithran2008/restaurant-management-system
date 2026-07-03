import { Mail } from 'lucide-react'
import { NewsletterForm } from '@/components/newsletter-form'

export function NewsletterBand() {
  return (
    <section className="bg-card py-20 md:py-24">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 text-center">
        <div className="flex size-14 items-center justify-center rounded-full border border-gold/40 text-gold">
          <Mail className="size-6" />
        </div>
        <h2 className="mt-6 text-balance font-[family-name:var(--font-heading)] text-3xl font-medium text-card-foreground md:text-4xl">
          Join the Maison Doré Circle
        </h2>
        <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
          Be the first to know about seasonal menus, chef&apos;s tables, and
          members-only events. No noise — only the good things.
        </p>
        <div className="mt-8 w-full max-w-md">
          <NewsletterForm />
        </div>
      </div>
    </section>
  )
}
