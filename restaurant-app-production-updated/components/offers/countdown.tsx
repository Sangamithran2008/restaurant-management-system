'use client'

import { useEffect, useState } from 'react'

type Remaining = {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getRemaining(target: number): Remaining {
  const diff = Math.max(0, target - Date.now())
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

/**
 * Countdown timer. `daysFromNow` sets a target relative to the client's
 * mount time so the offer always feels live and avoids hydration mismatch.
 */
export function Countdown({
  daysFromNow = 3,
  className,
}: {
  daysFromNow?: number
  className?: string
}) {
  const [target, setTarget] = useState<number | null>(null)
  const [remaining, setRemaining] = useState<Remaining | null>(null)

  useEffect(() => {
    const end = Date.now() + daysFromNow * 86_400_000
    setTarget(end)
  }, [daysFromNow])

  useEffect(() => {
    if (target === null) return
    setRemaining(getRemaining(target))
    const id = setInterval(() => setRemaining(getRemaining(target)), 1000)
    return () => clearInterval(id)
  }, [target])

  const units: { label: string; value: number }[] = [
    { label: 'Days', value: remaining?.days ?? 0 },
    { label: 'Hours', value: remaining?.hours ?? 0 },
    { label: 'Minutes', value: remaining?.minutes ?? 0 },
    { label: 'Seconds', value: remaining?.seconds ?? 0 },
  ]

  return (
    <div
      className={className}
      role="timer"
      aria-label="Time remaining for this offer"
    >
      <div className="flex items-center gap-3 sm:gap-4">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex min-w-16 flex-col items-center rounded-md border border-gold/40 bg-background/40 px-3 py-3 backdrop-blur-sm sm:min-w-20 sm:px-4"
          >
            <span className="font-[family-name:var(--font-heading)] text-3xl font-semibold tabular-nums text-gold sm:text-4xl">
              {String(unit.value).padStart(2, '0')}
            </span>
            <span className="mt-1 text-[0.6rem] uppercase tracking-luxe text-background/70">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
