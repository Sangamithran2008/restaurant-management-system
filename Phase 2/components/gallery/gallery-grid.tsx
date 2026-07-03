'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react'
import {
  galleryCategories,
  galleryImages,
  type GalleryCategory,
} from '@/lib/restaurant-data'
import { cn } from '@/lib/utils'

type Filter = 'All' | GalleryCategory
const filters: Filter[] = ['All', ...galleryCategories]

export function GalleryGrid() {
  const [active, setActive] = useState<Filter>('All')
  const [lightbox, setLightbox] = useState<number | null>(null)

  const images = useMemo(
    () =>
      active === 'All'
        ? galleryImages
        : galleryImages.filter((img) => img.category === active),
    [active],
  )

  const close = useCallback(() => setLightbox(null), [])
  const next = useCallback(
    () => setLightbox((i) => (i === null ? i : (i + 1) % images.length)),
    [images.length],
  )
  const prev = useCallback(
    () =>
      setLightbox((i) =>
        i === null ? i : (i - 1 + images.length) % images.length,
      ),
    [images.length],
  )

  useEffect(() => {
    if (lightbox === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [lightbox, close, next, prev])

  const activeImage = lightbox !== null ? images[lightbox] : null

  return (
    <div className="mx-auto max-w-7xl px-4 md:px-8">
      {/* Category filters */}
      <div className="flex flex-wrap justify-center gap-2">
        {filters.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => setActive(filter)}
            aria-pressed={active === filter}
            className={cn(
              'rounded-sm border px-5 py-2.5 text-xs font-medium uppercase tracking-luxe transition-all duration-300',
              active === filter
                ? 'border-gold bg-gold text-primary-foreground'
                : 'border-border text-muted-foreground hover:border-gold/60 hover:text-gold',
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* Masonry (CSS columns) */}
      <motion.div
        layout
        className="mt-12 columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4"
      >
        <AnimatePresence>
          {images.map((img, i) => (
            <motion.button
              key={img.src + img.category}
              type="button"
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => setLightbox(i)}
              aria-label={`View ${img.alt}`}
              className={cn(
                'group relative block w-full break-inside-avoid overflow-hidden rounded-md',
                img.span === 'tall' && 'aspect-[3/4]',
                img.span === 'wide' && 'aspect-[4/3]',
                img.span === 'normal' && 'aspect-square',
              )}
            >
              <Image
                src={img.src || '/placeholder.svg'}
                alt={img.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <div className="flex w-full items-center justify-between p-4">
                  <span className="text-sm text-background">{img.alt}</span>
                  <ZoomIn className="size-5 text-gold" />
                </div>
              </div>
              <span className="absolute left-3 top-3 rounded-sm bg-background/80 px-2 py-1 text-[0.6rem] uppercase tracking-luxe text-gold backdrop-blur-sm">
                {img.category}
              </span>
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Lightbox */}
      <AnimatePresence>
        {activeImage ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={activeImage.alt}
            onClick={close}
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close gallery"
              className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-sm text-background/80 transition-colors hover:text-gold"
            >
              <X className="size-6" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                prev()
              }}
              aria-label="Previous image"
              className="absolute left-2 flex size-12 items-center justify-center rounded-sm text-background/80 transition-colors hover:text-gold md:left-6"
            >
              <ChevronLeft className="size-7" />
            </button>
            <motion.div
              key={activeImage.src}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative mx-16 max-h-[82vh] w-full max-w-4xl"
            >
              <div className="relative aspect-[4/3] w-full">
                <Image
                  src={activeImage.src || '/placeholder.svg'}
                  alt={activeImage.alt}
                  fill
                  sizes="90vw"
                  className="rounded-md object-contain"
                />
              </div>
              <p className="mt-4 text-center text-sm text-background/80">
                {activeImage.alt}
                <span className="ml-2 text-gold">· {activeImage.category}</span>
              </p>
            </motion.div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                next()
              }}
              aria-label="Next image"
              className="absolute right-2 flex size-12 items-center justify-center rounded-sm text-background/80 transition-colors hover:text-gold md:right-6"
            >
              <ChevronRight className="size-7" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
