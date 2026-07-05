'use client'

import { useActionState, startTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createOfferSchema, type CreateOfferInput } from '@/lib/validations/offer.schema'
import { updateOfferAction } from '@/actions/offer.actions'
import { OfferFormFields } from '@/components/offers/offer-form-fields'

export type EditableOffer = {
  id: string
  title: string
  tag: string | null
  description: string
  code: string
  detail: string | null
  imageUrl: string | null
  discountType: 'PERCENTAGE' | 'FIXED'
  discountValue: number
  isFeatured: boolean
  isActive: boolean
  validFrom: Date | string | null
  validTo: Date | string | null
  usageLimit: number | null
  usedCount: number
}

/** Date | string | null -> "yyyy-MM-ddTHH:mm" for a <input type="datetime-local">, or '' if unset. */
function toDatetimeLocalValue(value: Date | string | null): string {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function AdminOfferEditForm({ offer }: { offer: EditableOffer }) {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(updateOfferAction, null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateOfferInput>({
    resolver: zodResolver(createOfferSchema),
    defaultValues: {
      title: offer.title,
      tag: offer.tag ?? '',
      description: offer.description,
      code: offer.code,
      detail: offer.detail ?? '',
      imageUrl: offer.imageUrl ?? '',
      discountType: offer.discountType,
      discountValue: offer.discountValue,
      isFeatured: offer.isFeatured,
      isActive: offer.isActive,
      validFrom: toDatetimeLocalValue(offer.validFrom),
      validTo: toDatetimeLocalValue(offer.validTo),
      usageLimit: offer.usageLimit ?? undefined,
    },
  })

  const onValid = (data: CreateOfferInput) => {
    const formData = new FormData()
    formData.set('id', offer.id)
    formData.set('title', data.title)
    formData.set('code', data.code)
    formData.set('tag', data.tag ?? '')
    formData.set('description', data.description)
    formData.set('detail', data.detail ?? '')
    formData.set('imageUrl', data.imageUrl ?? '')
    formData.set('discountType', data.discountType)
    formData.set('discountValue', String(data.discountValue))
    formData.set('validFrom', data.validFrom ?? '')
    formData.set('validTo', data.validTo ?? '')
    formData.set('usageLimit', data.usageLimit != null ? String(data.usageLimit) : '')
    formData.set('isFeatured', data.isFeatured ? 'on' : 'off')
    formData.set('isActive', data.isActive ? 'on' : 'off')
    startTransition(() => formAction(formData))
  }

  if (state?.success) {
    router.push('/admin/offers')
    router.refresh()
    return null
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-5">
      {state && !state.success && (
        <p className="rounded-md border border-red-900 bg-red-950/50 px-4 py-3 text-sm text-red-400">
          {state.error}
        </p>
      )}

      <OfferFormFields register={register} errors={errors} setValue={setValue} onCodeChange={() => {}} />

      {/* usedCount is a system-tracked counter (incremented at checkout, once
          the Ordering module exists) — read-only here, never editable via
          this form. */}
      <p className="text-xs text-neutral-500">
        Used {offer.usedCount} time{offer.usedCount === 1 ? '' : 's'}
        {offer.usageLimit ? ` of ${offer.usageLimit} allowed` : ' (no usage limit)'}.
      </p>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-amber-500 px-5 py-2 text-sm font-medium text-black hover:bg-amber-400 disabled:opacity-60"
        >
          {isPending ? 'Saving…' : 'Save Changes'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/offers')}
          className="rounded-md border border-neutral-700 px-5 py-2 text-sm text-neutral-300 hover:border-neutral-500"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
