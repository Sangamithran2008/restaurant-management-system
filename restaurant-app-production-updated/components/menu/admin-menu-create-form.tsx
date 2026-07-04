'use client'

import { useActionState, startTransition, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createMenuItemSchema, type CreateMenuItemInput } from '@/lib/validations/menu.schema'
import { createMenuItemAction } from '@/actions/menu.actions'
import { MenuItemFormFields, type CategoryOption } from '@/components/menu/menu-item-form-fields'

// Turns "Pasta & Risotto" into "pasta-risotto" — same slugify convention as
// prisma/seed.ts, kept client-side here purely for live suggestion as the
// admin types; the server action re-validates the final slug regardless.
function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

export function AdminMenuCreateForm({ categories }: { categories: CategoryOption[] }) {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(createMenuItemAction, null)
  const [slugTouched, setSlugTouched] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateMenuItemInput>({
    resolver: zodResolver(createMenuItemSchema),
    defaultValues: { isVeg: true, isPopular: false, isAvailable: true, spiceLevel: 0, sortOrder: 0 },
  })

  const onValid = (data: CreateMenuItemInput) => {
    const formData = new FormData()
    formData.set('categoryId', data.categoryId)
    formData.set('name', data.name)
    formData.set('slug', data.slug)
    formData.set('description', data.description)
    formData.set('price', String(data.price))
    formData.set('isVeg', data.isVeg ? 'on' : 'off')
    formData.set('spiceLevel', String(data.spiceLevel))
    formData.set('isPopular', data.isPopular ? 'on' : 'off')
    formData.set('isAvailable', data.isAvailable ? 'on' : 'off')
    formData.set('tags', data.tags ?? '')
    formData.set('sortOrder', String(data.sortOrder))
    const file = fileInputRef.current?.files?.[0]
    if (file) formData.set('image', file)
    startTransition(() => formAction(formData))
  }

  if (state?.success) {
    router.push('/admin/menu')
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

      <MenuItemFormFields
        register={register}
        errors={errors}
        setValue={setValue}
        categories={categories}
        onNameChange={(value) => {
          if (!slugTouched) setValue('slug', slugify(value))
        }}
        onSlugChange={() => setSlugTouched(true)}
      />

      <div>
        <label htmlFor="image" className="mb-1 block text-sm text-neutral-400">Image</label>
        <input
          id="image"
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="text-sm text-neutral-300"
        />
        <p className="mt-1 text-xs text-neutral-600">JPEG, PNG, WEBP, or AVIF. Max 5MB.</p>
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-md bg-amber-500 px-5 py-2 text-sm font-medium text-black hover:bg-amber-400 disabled:opacity-60"
        >
          {isPending ? 'Creating…' : 'Create Menu Item'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin/menu')}
          className="rounded-md border border-neutral-700 px-5 py-2 text-sm text-neutral-300 hover:border-neutral-500"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
