'use client'

import type { UseFormRegister, FieldErrors, UseFormSetValue } from 'react-hook-form'
import type { CreateOfferInput } from '@/lib/validations/offer.schema'

// ============================================================================
// Shared field markup for the Create and Edit offer forms — pulled out so
// the two forms (which differ only in which Server Action they submit to)
// never duplicate the same set of inputs. Mirrors
// components/menu/menu-item-form-fields.tsx.
// ============================================================================

const inputClass =
  'w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:border-amber-500 focus:outline-none'

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-red-400">{message}</p>
}

export function OfferFormFields({
  register,
  errors,
  setValue,
  onCodeChange,
}: {
  register: UseFormRegister<CreateOfferInput>
  errors: FieldErrors<CreateOfferInput>
  setValue: UseFormSetValue<CreateOfferInput>
  onCodeChange: () => void
}) {
  void setValue // reserved for callers that want to imperatively sync fields, kept in the prop list for that use

  return (
    <>
      <div>
        <label htmlFor="title" className="mb-1 block text-sm text-neutral-400">Title</label>
        <input id="title" className={inputClass} {...register('title')} />
        <FieldError message={errors.title?.message} />
      </div>

      <div>
        <label htmlFor="code" className="mb-1 block text-sm text-neutral-400">Code</label>
        <input
          id="code"
          placeholder="WELCOME15"
          className={`${inputClass} font-mono uppercase`}
          {...register('code', { onChange: onCodeChange })}
        />
        <FieldError message={errors.code?.message} />
      </div>

      <div>
        <label htmlFor="tag" className="mb-1 block text-sm text-neutral-400">Badge Tag (optional)</label>
        <input id="tag" placeholder="Limited, Signature Experience…" className={inputClass} {...register('tag')} />
        <FieldError message={errors.tag?.message} />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm text-neutral-400">Description</label>
        <textarea id="description" rows={3} className={inputClass} {...register('description')} />
        <FieldError message={errors.description?.message} />
      </div>

      <div>
        <label htmlFor="detail" className="mb-1 block text-sm text-neutral-400">Fine Print (optional)</label>
        <textarea id="detail" rows={2} className={inputClass} {...register('detail')} />
        <FieldError message={errors.detail?.message} />
      </div>

      <div>
        <label htmlFor="imageUrl" className="mb-1 block text-sm text-neutral-400">Image URL (optional)</label>
        <input id="imageUrl" placeholder="https://…" className={inputClass} {...register('imageUrl')} />
        <FieldError message={errors.imageUrl?.message} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="discountType" className="mb-1 block text-sm text-neutral-400">Discount Type</label>
          <select id="discountType" className={inputClass} {...register('discountType')}>
            <option value="PERCENTAGE">Percentage</option>
            <option value="FIXED">Fixed Amount</option>
          </select>
          <FieldError message={errors.discountType?.message} />
        </div>
        <div>
          <label htmlFor="discountValue" className="mb-1 block text-sm text-neutral-400">Discount Value</label>
          <input id="discountValue" type="number" step="0.01" min="0" className={inputClass} {...register('discountValue')} />
          <FieldError message={errors.discountValue?.message} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="validFrom" className="mb-1 block text-sm text-neutral-400">Valid From (optional)</label>
          <input id="validFrom" type="datetime-local" className={inputClass} {...register('validFrom')} />
          <FieldError message={errors.validFrom?.message} />
        </div>
        <div>
          <label htmlFor="validTo" className="mb-1 block text-sm text-neutral-400">Valid To (optional)</label>
          <input id="validTo" type="datetime-local" className={inputClass} {...register('validTo')} />
          <FieldError message={errors.validTo?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="usageLimit" className="mb-1 block text-sm text-neutral-400">Usage Limit (optional)</label>
        <input id="usageLimit" type="number" min={1} className={inputClass} {...register('usageLimit')} />
        <FieldError message={errors.usageLimit?.message} />
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" {...register('isFeatured')} /> Featured
        </label>
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" {...register('isActive')} /> Active
        </label>
      </div>
    </>
  )
}
