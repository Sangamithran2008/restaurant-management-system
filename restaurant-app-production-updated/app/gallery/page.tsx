import type { Metadata } from 'next'
import { PageHero } from '@/components/page-hero'
import { GalleryGrid } from '@/components/gallery/gallery-grid'
import { CtaBand } from '@/components/cta-band'

export const metadata: Metadata = {
  title: 'Gallery',
  description:
    'Step inside Maison Doré — a visual journey through our cuisine, dining rooms, kitchen, team and private events.',
}

export default function GalleryPage() {
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        title="A Feast for the Eyes"
        description="Ambience, artistry, and the small details that define an evening with us."
        image="/images/interior-bar.png"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Gallery' }]}
      />
      <section className="py-20 md:py-28">
        <GalleryGrid />
      </section>
      <CtaBand />
    </>
  )
}
