'use client'

import { useActionState, startTransition, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { createMenuItemSchema, type CreateMenuItemInput } from '@/lib/validations/menu.schema'
import { updateMenuItemAction } from '@/actions/menu.actions'
import { MenuItemFormFields, type CategoryOption } from '@/components/menu/menu-item-form-fields'

export type EditableMenuItem = {
  id: string
  categoryId: string
  name: string
  slug: string
  description: string
  price: number
  imageUrl: string | null
  isVeg: boolean
  spiceLevel: number
  isPopular: boolean
  isAvailable: boolean
  tags: string[]
  sortOrder: number
}

export function AdminMenuEditForm({
  item,
  categories,
}: {
  item: EditableMenuItem
  categories: CategoryOption[]
}) {
  const router = useRouter()
  const [state, formAction, isPending] = useActionState(updateMenuItemAction, null)
  const [removeImage, setRemoveImage] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateMenuItemInput>({
    resolver: zodResolver(createMenuItemSchema),
    defaultValues: {
      categoryId: item.categoryId,
      name: item.name,
      slug: item.slug,
      description: item.description,
      price: item.price,
      isVeg: item.isVeg,
      spiceLevel: item.spiceLevel,
      isPopular: item.isPopular,
      isAvailable: item.isAvailable,
      tags: item.tags.join(', '),
      sortOrder: item.sortOrder,
    },
  })

  const onValid = (data: CreateMenuItemInput) => {
    const formData = new FormData()
    formData.set('id', item.id)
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
    formData.set('removeImage', removeImage ? 'on' : 'off')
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
        // Slug is not auto-derived from name on Edit — the item may already
        // be linked to (e.g. bookmarked) by its existing slug, so silently
        // rewriting it on every name keystroke would be surprising here in
        // a way it isn't on Create.
        onNameChange={() => {}}
        onSlugChange={() => {}}
      />

      <div>
        <label htmlFor="image" className="mb-1 block text-sm text-neutral-400">Image</label>
        {item.imageUrl && !removeImage && (
          <div className="mb-2 flex items-center gap-3">
            <div className="relative size-16 overflow-hidden rounded-md border border-neutral-700">
              <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
            </div>
            <button
              type="button"
              onClick={() => setRemoveImage(true)}
              className="text-xs text-red-400 hover:underline"
            >
              Remove image
            </button>
          </div>
        )}
        {removeImage && (
          <p className="mb-2 text-xs text-neutral-500">
            Image will be removed on save.{' '}
            <button type="button" onClick={() => setRemoveImage(false)} className="text-amber-500 hover:underline">
              Undo
            </button>
          </p>
        )}
        <input
          id="image"
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="text-sm text-neutral-300"
        />
        <p className="mt-1 text-xs text-neutral-600">
          Uploading a new image replaces the current one. JPEG, PNG, WEBP, or AVIF. Max 5MB.
        </p>
      </div>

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
          onClick={() => router.push('/admin/menu')}
          className="rounded-md border border-neutral-700 px-5 py-2 text-sm text-neutral-300 hover:border-neutral-500"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
