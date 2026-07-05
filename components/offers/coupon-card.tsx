'use client'

import { useState } from 'react'
import { Check, Copy, Scissors } from 'lucide-react'
import { cn } from '@/lib/utils'

export type Coupon = {
  code: string
  title: string
  description: string
  discount: string
}

export function CouponCard({ coupon }: { coupon: Coupon }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(coupon.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="relative flex flex-col overflow-hidden rounded-md border border-border bg-card">
      {/* Perforated left edge */}
      <div className="flex flex-1 items-stretch">
        <div className="flex w-20 shrink-0 flex-col items-center justify-center border-r border-dashed border-border bg-gold/10 p-4 text-center">
          <span className="font-[family-name:var(--font-heading)] text-2xl font-semibold leading-none text-gold">
            {coupon.discount}
          </span>
          <Scissors className="mt-2 size-4 text-gold/60" />
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <h3 className="font-[family-name:var(--font-heading)] text-xl text-card-foreground">
            {coupon.title}
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {coupon.description}
          </p>
          <button
            type="button"
            onClick={copy}
            className={cn(
              'mt-2 flex items-center justify-between gap-2 rounded-sm border border-dashed px-3 py-2 text-sm transition-colors',
              copied
                ? 'border-gold bg-gold/10 text-gold'
                : 'border-border text-foreground hover:border-gold',
            )}
            aria-label={`Copy coupon code ${coupon.code}`}
          >
            <span className="font-mono uppercase tracking-luxe">
              {coupon.code}
            </span>
            {copied ? (
              <span className="flex items-center gap-1 text-xs uppercase tracking-luxe">
                <Check className="size-4" /> Copied
              </span>
            ) : (
              <Copy className="size-4 text-gold" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
