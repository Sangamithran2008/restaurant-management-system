import { PageHero } from '@/components/page-hero'

export type LegalSection = {
  heading: string
  body: string[]
}

type LegalLayoutProps = {
  title: string
  eyebrow: string
  label: string
  updated: string
  intro: string
  sections: LegalSection[]
}

export function LegalLayout({
  title,
  eyebrow,
  label,
  updated,
  intro,
  sections,
}: LegalLayoutProps) {
  return (
    <>
      <PageHero
        eyebrow={eyebrow}
        title={title}
        image="/images/ambience-plating.png"
        crumbs={[{ label: 'Home', href: '/' }, { label }]}
      />
      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-3xl px-4 md:px-8">
          <p className="text-xs uppercase tracking-luxe text-gold">
            Last updated: {updated}
          </p>
          <p className="mt-6 text-pretty leading-relaxed text-muted-foreground">
            {intro}
          </p>

          <div className="mt-12 flex flex-col gap-10">
            {sections.map((section, i) => (
              <div key={section.heading} className="flex flex-col gap-3">
                <h2 className="font-[family-name:var(--font-heading)] text-2xl text-foreground">
                  {i + 1}. {section.heading}
                </h2>
                {section.body.map((paragraph, j) => (
                  <p
                    key={j}
                    className="text-pretty leading-relaxed text-muted-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
