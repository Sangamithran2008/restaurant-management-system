import type { Metadata } from 'next'
import Image from 'next/image'
import { Award } from 'lucide-react'
import { PageHero } from '@/components/page-hero'
import { SectionHeading } from '@/components/section-heading'
import { CtaBand } from '@/components/cta-band'
import { Reveal } from '@/components/motion/reveal'
import { awards, chefs, restaurant, timeline } from '@/lib/restaurant-data'

export const metadata: Metadata = {
  title: 'About',
  description:
    'The story of Maison Doré — our philosophy, our journey from a twelve-seat counter to a two-star destination, our chefs, and our accolades.',
}

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Our Story"
        title="A Legacy of Fine Dining"
        description="From an intimate counter to a world-renowned destination, our devotion to the craft has never wavered."
        image="/images/about-story.png"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'About' }]}
      />

      {/* Story */}
      <section className="py-20 md:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-8 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/5] overflow-hidden rounded-md">
              <Image
                src="/images/about-story.png"
                alt="The dining room at Maison Doré"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-col gap-5">
            <span className="gold-rule text-xs uppercase tracking-luxe text-gold">
              Est. 2009
            </span>
            <h2 className="text-balance text-3xl font-medium leading-tight text-foreground md:text-4xl">
              Where Every Plate Tells a Story
            </h2>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              {restaurant.description} What began as a twelve-seat counter has
              grown into a celebrated room, yet our founding belief remains
              unchanged: exceptional ingredients, treated with restraint and
              reverence, create the most memorable experiences.
            </p>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              Every evening, our brigade works in quiet harmony to bring you
              seasonal menus that honour tradition while embracing the
              contemporary. We invite you to slow down, savour, and stay a
              while.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Timeline */}
      <section className="bg-card py-20 md:py-28">
        <div className="mx-auto max-w-4xl px-4 md:px-8">
          <SectionHeading
            eyebrow="Our Journey"
            title="Milestones"
            description="The moments that shaped Maison Doré."
          />
          <ol className="relative mt-14 flex flex-col gap-10 border-l border-border pl-8">
            {timeline.map((item, i) => (
              <Reveal key={item.year} delay={i * 0.08}>
                <li className="relative">
                  <span className="absolute -left-[42px] top-1 flex size-4 items-center justify-center rounded-full border border-gold bg-background">
                    <span className="size-1.5 rounded-full bg-gold" />
                  </span>
                  <span className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-gold">
                    {item.year}
                  </span>
                  <h3 className="mt-1 text-xl text-card-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Chefs */}
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <SectionHeading
            eyebrow="The Team"
            title="Meet Our Chefs"
            description="Artisans whose passion and precision define every dish we serve."
          />
          <div className="mt-14 grid gap-8 md:grid-cols-2">
            {chefs.map((chef, i) => (
              <Reveal key={chef.name} delay={i * 0.1}>
                <article className="flex flex-col gap-6 rounded-md border border-border bg-card p-6 sm:flex-row sm:items-center">
                  <div className="relative size-40 shrink-0 overflow-hidden rounded-md">
                    <Image
                      src={chef.image || '/placeholder.svg'}
                      alt={chef.name}
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <h3 className="font-[family-name:var(--font-heading)] text-2xl text-card-foreground">
                      {chef.name}
                    </h3>
                    <p className="text-xs uppercase tracking-luxe text-gold">
                      {chef.role}
                    </p>
                    <p className="text-pretty leading-relaxed text-muted-foreground">
                      {chef.bio}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Awards */}
      <section className="bg-card py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <SectionHeading
            eyebrow="Recognition"
            title="Awards & Accolades"
            description="We are honoured to be recognised among the world's finest."
          />
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {awards.map((award, i) => (
              <Reveal key={award.title} delay={i * 0.08}>
                <div className="flex h-full flex-col items-center gap-3 rounded-md border border-border bg-background p-8 text-center">
                  <Award className="size-8 text-gold" />
                  <p className="font-[family-name:var(--font-heading)] text-lg leading-tight text-foreground">
                    {award.title}
                  </p>
                  <span className="text-sm text-muted-foreground">
                    {award.year}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  )
}
