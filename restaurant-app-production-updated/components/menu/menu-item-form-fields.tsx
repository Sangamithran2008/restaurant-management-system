'use client'

import type { UseFormRegister, FieldErrors, UseFormSetValue } from 'react-hook-form'
import type { CreateMenuItemInput } from '@/lib/validations/menu.schema'

// ============================================================================
// Shared field markup for the Create and Edit menu item forms — pulled out
// so the two forms (which differ only in which Server Action they submit
// to and whether an existing image can be removed) never duplicate the
// same set of inputs. Mirrors the reuse pattern already established by
// components/auth/auth-ui.tsx for the auth forms.
// ============================================================================

export type CategoryOption = { id: string; name: string; isActive: boolean }

const inputClass =
  'w-full rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-white placeholder:text-neutral-600 focus:border-amber-500 focus:outline-none'

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-red-400">{message}</p>
}

export function MenuItemFormFields({
  register,
  errors,
  setValue,
  categories,
  onNameChange,
  onSlugChange,
}: {
  register: UseFormRegister<CreateMenuItemInput>
  errors: FieldErrors<CreateMenuItemInput>
  setValue: UseFormSetValue<CreateMenuItemInput>
  categories: CategoryOption[]
  onNameChange: (value: string) => void
  onSlugChange: () => void
}) {
  void setValue // reserved for callers that want to imperatively sync slug <-> name; kept in the prop list for that use

  return (
    <>
      <div>
        <label htmlFor="name" className="mb-1 block text-sm text-neutral-400">Name</label>
        <input
          id="name"
          className={inputClass}
          {...register('name', { onChange: (e) => onNameChange(e.target.value) })}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div>
        <label htmlFor="slug" className="mb-1 block text-sm text-neutral-400">Slug</label>
        <input
          id="slug"
          className={inputClass}
          {...register('slug', { onChange: onSlugChange })}
        />
        <FieldError message={errors.slug?.message} />
      </div>

      <div>
        <label htmlFor="categoryId" className="mb-1 block text-sm text-neutral-400">Category</label>
        <select id="categoryId" className={inputClass} {...register('categoryId')}>
          <option value="">Select a category…</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}{!category.isActive ? ' (inactive)' : ''}
            </option>
          ))}
        </select>
        <FieldError message={errors.categoryId?.message} />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm text-neutral-400">Description</label>
        <textarea id="description" rows={4} className={inputClass} {...register('description')} />
        <FieldError message={errors.description?.message} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className="mb-1 block text-sm text-neutral-400">Price ($)</label>
          <input id="price" type="number" step="0.01" min="0" className={inputClass} {...register('price')} />
          <FieldError message={errors.price?.message} />
        </div>
        <div>
          <label htmlFor="spiceLevel" className="mb-1 block text-sm text-neutral-400">Spice Level (0–3)</label>
          <input id="spiceLevel" type="number" min={0} max={3} className={inputClass} {...register('spiceLevel')} />
          <FieldError message={errors.spiceLevel?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="tags" className="mb-1 block text-sm text-neutral-400">Tags (comma-separated)</label>
        <input id="tags" placeholder="chef's special, seasonal" className={inputClass} {...register('tags')} />
        <FieldError message={errors.tags?.message} />
      </div>

      <div>
        <label htmlFor="sortOrder" className="mb-1 block text-sm text-neutral-400">Sort Order</label>
        <input id="sortOrder" type="number" min={0} className={inputClass} {...register('sortOrder')} />
        <FieldError message={errors.sortOrder?.message} />
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" {...register('isVeg')} /> Vegetarian
        </label>
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" {...register('isPopular')} /> Popular
        </label>
        <label className="flex items-center gap-2 text-sm text-neutral-300">
          <input type="checkbox" {...register('isAvailable')} /> Available
        </label>
      </div>
    </>
  )
}
