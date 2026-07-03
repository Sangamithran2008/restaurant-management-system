'use client'

import { useActionState, startTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createReservationSchema, type CreateReservationInput } from '@/lib/validations/reservation.schema'
import { createReservationAction } from '@/actions/reservation.actions'

// ============================================================================
// NOTE ON THIS FILE
// ----------------------------------------------------------------------------
// The real Reservation UI (design, layout, field styling) was not part of
// any upload in this conversation — only the Phase 3 backend layer, then
// Phase 4 auth. This component is a functional connector: it validates
// with the same Zod schema the server re-checks, calls
// createReservationAction, and surfaces success/availability errors.
//
// To use your existing Reservation form instead: keep its JSX/styling,
// replace its onSubmit with `onValid` below (or lift this hook's state/
// handlers into it), and keep the `name` attributes on inputs matching
// this schema's field names if you submit via a native <form action>
// instead of the FormData building shown here.
// ============================================================================

export function ReservationForm() {
  const [state, formAction, isPending] = useActionState(createReservationAction, null)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateReservationInput>({ resolver: zodResolver(createReservationSchema) })

  const onValid = (data: CreateReservationInput) => {
    const formData = new FormData()
    formData.set('name', data.name)
    formData.set('phone', data.phone)
    formData.set('email', data.email)
    formData.set('guests', String(data.guests))
    formData.set('date', data.date)
    formData.set('time', data.time)
    formData.set('specialRequest', data.specialRequest ?? '')
    formData.set('website', '') // honeypot
    startTransition(() => formAction(formData))
  }

  if (state?.success && state.data.id !== 'noop') {
    return (
      <div className="w-full max-w-md rounded-lg border border-neutral-800 bg-neutral-950 p-8 text-center">
        <h2 className="font-serif text-2xl text-white">Reservation Requested</h2>
        <p className="mt-3 text-neutral-400">
          {state.data.tableLabel
            ? `You're booked for table ${state.data.tableLabel}. `
            : ''}
          We'll confirm shortly — a confirmation notification will be sent once email/SMS delivery is wired up.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="w-full max-w-md space-y-5">
      {state && !state.success && (
        <div role="alert" className="rounded-md border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-300">
          {state.error}
        </div>
      )}

      <div>
        <label htmlFor="name" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Name</label>
        <input id="name" {...register('name')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
        {errors.name && <p className="mt-1.5 text-xs text-red-400">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="phone" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Phone</label>
          <input id="phone" type="tel" {...register('phone')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
          {errors.phone && <p className="mt-1.5 text-xs text-red-400">{errors.phone.message}</p>}
        </div>
        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Email</label>
          <input id="email" type="email" {...register('email')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
          {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label htmlFor="date" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Date</label>
          <input id="date" type="date" {...register('date')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
          {errors.date && <p className="mt-1.5 text-xs text-red-400">{errors.date.message}</p>}
        </div>
        <div>
          <label htmlFor="time" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Time</label>
          <input id="time" placeholder="7:30 PM" {...register('time')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
          {errors.time && <p className="mt-1.5 text-xs text-red-400">{errors.time.message}</p>}
        </div>
        <div>
          <label htmlFor="guests" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Guests</label>
          <input id="guests" type="number" min={1} {...register('guests')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
          {errors.guests && <p className="mt-1.5 text-xs text-red-400">{errors.guests.message}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="specialRequest" className="mb-1.5 block text-xs uppercase tracking-wider text-neutral-400">Special Request (optional)</label>
        <textarea id="specialRequest" rows={3} {...register('specialRequest')} className="w-full rounded-md border border-neutral-700 bg-neutral-900 px-3.5 py-2.5 text-white outline-none focus:border-amber-500" />
        {errors.specialRequest && <p className="mt-1.5 text-xs text-red-400">{errors.specialRequest.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-md bg-amber-500 px-4 py-2.5 font-medium text-black transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? 'Checking availability…' : 'Reserve Table'}
      </button>
    </form>
  )
}
