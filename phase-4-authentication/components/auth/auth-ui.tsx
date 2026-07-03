// ============================================================================
// Auth UI primitives
// ----------------------------------------------------------------------------
// NOTE: this project's real design system (Button, Input, Card, etc.) was
// not included in the uploaded project — only the Phase 3 Supabase/Prisma
// layer was present. These primitives approximate the described "luxury
// black + gold + white" palette with plain Tailwind so Phase 4 is fully
// functional today. They're intentionally isolated in this one file with
// simple prop shapes so swapping them for your real components later is a
// find-and-replace of the import, not a rewrite of every form.
// ============================================================================

import { type InputHTMLAttributes, type LabelHTMLAttributes, forwardRef } from 'react'

export function AuthCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-md rounded-lg border border-neutral-800 bg-neutral-950 p-8 shadow-2xl shadow-black/40">
      {children}
    </div>
  )
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-8 text-center">
      <h1 className="font-serif text-2xl tracking-wide text-white">{title}</h1>
      {subtitle && <p className="mt-2 text-sm text-neutral-400">{subtitle}</p>}
    </div>
  )
}

export const AuthLabel = (props: LabelHTMLAttributes<HTMLLabelElement>) => (
  <label {...props} className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-neutral-400" />
)

export const AuthInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function AuthInput(props, ref) {
    return (
      <input
        ref={ref}
        {...props}
        className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white placeholder-neutral-600 outline-none transition-colors focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
      />
    )
  },
)

export function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null
  return <p className="mt-1.5 text-xs text-red-400">{messages[0]}</p>
}

export function FormBanner({
  variant,
  children,
}: {
  variant: 'error' | 'success'
  children: React.ReactNode
}) {
  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={
        variant === 'error'
          ? 'mb-6 rounded-md border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300'
          : 'mb-6 rounded-md border border-emerald-900/50 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300'
      }
    >
      {children}
    </div>
  )
}

export function SubmitButton({
  isPending,
  children,
}: {
  isPending: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="submit"
      disabled={isPending}
      className="w-full rounded-md bg-amber-500 px-4 py-2.5 font-medium text-black transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isPending ? 'Please wait…' : children}
    </button>
  )
}

export function AuthFooterLink({ href, label, cta }: { href: string; label: string; cta: string }) {
  return (
    <p className="mt-6 text-center text-sm text-neutral-500">
      {label}{' '}
      <a href={href} className="font-medium text-amber-500 hover:text-amber-400">
        {cta}
      </a>
    </p>
  )
}
