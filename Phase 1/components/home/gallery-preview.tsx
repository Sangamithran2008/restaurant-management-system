import Image from 'next/image'
import { SectionHeading } from '@/components/section-heading'
import { LuxeButton } from '@/components/ui/luxe-button'
import { galleryImages } from '@/lib/restaurant-data'

export function GalleryPreview() {
  const preview = galleryImages.slice(0, 6)

  return (
    <section className="bg-card py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <SectionHeading
          eyebrow="Gallery"
          title="Moments at Maison Doré"
          description="Ambience, artistry, and the small details that define an evening with us."
        />
        <div className="mt-14 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {preview.map((img, i) => (
            <div
              key={img.src + i}
              className="group relative aspect-square overflow-hidden rounded-md"
            >
              <Image
                src={img.src || '/placeholder.svg'}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/30" />
            </div>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <LuxeButton href="/gallery" variant="outline">
            View Full Gallery
          </LuxeButton>
        </div>
      </div>
    </section>
  )
}
