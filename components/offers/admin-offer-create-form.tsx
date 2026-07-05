'use client'

import { useActionState, startTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createOfferSchema, type CreateOfferInput } from '@/lib/validations/offer.schema'
import { createOfferAction } from '@/actions/offer.actions'
import { OfferFormFields } from '@/components/offers/offer-form-fields'

export function AdminOfferCreateForm() {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(createOfferAction, null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateOfferInput>({
    resolver: zodResolver(createOfferSchema),
    defaultValues: { discountType: 'PERCENTAGE', isFeatured: false, isActive: true },
  })

  const onValid = (data: CreateOfferInput) => {
    const formData = new FormData()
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

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-amber-500 px-5 py-2 text-sm font-medium text-black hover:bg-amber-400 disabled:opacity-60"
        >
          {isPending ? 'Creating…' : 'Create Offer'}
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
