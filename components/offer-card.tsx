import Image from 'next/image'
import { Tag } from 'lucide-react'
import type { PublicOffer } from '@/lib/offers/queries'
import { cn } from '@/lib/utils'
import { LuxeButton } from '@/components/ui/luxe-button'

export function OfferCard({
  offer,
  className,
}: {
  offer: PublicOffer
  className?: string
}) {
  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-md border border-border bg-card',
        className,
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={offer.imageUrl || '/placeholder.svg'}
          alt={offer.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        {offer.tag && (
          <span className="absolute left-4 top-4 rounded-sm bg-gold px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-primary-foreground">
            {offer.tag}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <h3 className="font-[family-name:var(--font-heading)] text-2xl text-card-foreground">
          {offer.title}
        </h3>
        <p className="flex-1 text-sm leading-relaxed text-muted-foreground">
          {offer.description}
        </p>
        {offer.detail && <p className="text-xs text-muted-foreground/80">{offer.detail}</p>}
        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <span className="flex items-center gap-2 text-sm text-gold">
            <Tag className="size-4" />
            <span className="font-mono tracking-wide">{offer.code}</span>
          </span>
          <LuxeButton href="/reservation" variant="outline" size="sm">
            Redeem
          </LuxeButton>
        </div>
      </div>
    </article>
  )
}
