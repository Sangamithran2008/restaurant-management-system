import 'server-only'
import { createAdminClient } from '@/lib/supabase/admin'

// ============================================================================
// Menu Item Image Storage
// ----------------------------------------------------------------------------
// Uses the 'menu-images' bucket already provisioned in
// supabase/sql/003_storage_buckets.sql (public read, staff-only write via
// RLS). Uploads here go through the service-role admin client rather than
// the RLS-respecting server client — exactly the case
// lib/supabase/admin.ts's own doc comment anticipates ("Storage
// uploads/deletes initiated by trusted server code — admin dashboard
// server actions"). The Server Action calling these functions has already
// enforced MENU_MANAGE_ROLES before either of these run, so bypassing RLS
// here does not widen who can write; it only avoids a redundant second
// authorization check inside Storage.
// ============================================================================

const BUCKET = 'menu-images'
const MAX_FILE_SIZE = 5 * 1024 * 1024 // matches the bucket's file_size_limit
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']

export type MenuImageUploadResult =
  | { ok: true; publicUrl: string }
  | { ok: false; error: string }

/** Uploads a validated menu item image and returns its public URL. */
export async function uploadMenuItemImage(file: File): Promise<MenuImageUploadResult> {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { ok: false, error: 'Image must be JPEG, PNG, WEBP, or AVIF.' }
  }
  if (file.size > MAX_FILE_SIZE) {
    return { ok: false, error: 'Image must be smaller than 5MB.' }
  }

  const supabase = createAdminClient()
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  })

  if (error) {
    console.error('uploadMenuItemImage failed:', error)
    return { ok: false, error: 'Image upload failed. Please try again.' }
  }

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return { ok: true, publicUrl: data.publicUrl }
}

/**
 * Deletes a previously uploaded image by its full public URL. Tolerant of
 * URLs that don't belong to this bucket (e.g. a seeded static
 * `/images/...` asset from lib/restaurant-data.ts) — those are silently
 * skipped rather than erroring, since not every MenuItem.imageUrl was
 * necessarily uploaded through this helper.
 */
export async function deleteMenuItemImage(imageUrl: string | null | undefined): Promise<void> {
  if (!imageUrl) return

  const marker = `/storage/v1/object/public/${BUCKET}/`
  const markerIndex = imageUrl.indexOf(marker)
  if (markerIndex === -1) return

  const path = imageUrl.slice(markerIndex + marker.length)
  const supabase = createAdminClient()
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) {
    console.error('deleteMenuItemImage failed:', error)
  }
}
