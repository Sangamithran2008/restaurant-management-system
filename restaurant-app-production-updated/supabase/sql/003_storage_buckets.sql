-- ============================================================================
-- 003_storage_buckets.sql
-- ----------------------------------------------------------------------------
-- Creates the Storage buckets and their access policies. Run after
-- 001 and 002. Storage's own RLS system works the same way as table RLS,
-- but against storage.objects, filtered by bucket_id and the object's
-- path (storage.foldername(name)).
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Buckets
-- ----------------------------------------------------------------------------
-- All five buckets are PUBLIC for read (this is a public restaurant site —
-- every menu photo, gallery image, chef portrait, and logo is meant to be
-- viewed by anyone) and PRIVATE for write (only staff/service role can
-- upload or delete). user-avatars is the one exception: a customer may
-- upload their own avatar.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('menu-images',    'menu-images',    true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']),
  ('gallery-images',  'gallery-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']),
  ('chef-images',     'chef-images',    true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']),
  ('branding',        'branding',       true, 2097152, array['image/jpeg','image/png','image/webp','image/svg+xml','image/x-icon']),
  ('user-avatars',    'user-avatars',   true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- menu-images / gallery-images / chef-images / branding
-- Public read. Staff-only write. These four share identical policy shape,
-- so the pattern is repeated per bucket rather than parameterized, to keep
-- each policy independently auditable in the Supabase dashboard.
-- ----------------------------------------------------------------------------

create policy "menu_images_public_read"
  on storage.objects for select
  using (bucket_id = 'menu-images');

create policy "menu_images_staff_write"
  on storage.objects for insert
  with check (bucket_id = 'menu-images' and public.is_staff());

create policy "menu_images_staff_update"
  on storage.objects for update
  using (bucket_id = 'menu-images' and public.is_staff());

create policy "menu_images_staff_delete"
  on storage.objects for delete
  using (bucket_id = 'menu-images' and public.is_staff());

create policy "gallery_images_public_read"
  on storage.objects for select
  using (bucket_id = 'gallery-images');

create policy "gallery_images_staff_write"
  on storage.objects for insert
  with check (bucket_id = 'gallery-images' and public.is_staff());

create policy "gallery_images_staff_update"
  on storage.objects for update
  using (bucket_id = 'gallery-images' and public.is_staff());

create policy "gallery_images_staff_delete"
  on storage.objects for delete
  using (bucket_id = 'gallery-images' and public.is_staff());

create policy "chef_images_public_read"
  on storage.objects for select
  using (bucket_id = 'chef-images');

create policy "chef_images_staff_write"
  on storage.objects for insert
  with check (bucket_id = 'chef-images' and public.is_staff());

create policy "chef_images_staff_update"
  on storage.objects for update
  using (bucket_id = 'chef-images' and public.is_staff());

create policy "chef_images_staff_delete"
  on storage.objects for delete
  using (bucket_id = 'chef-images' and public.is_staff());

create policy "branding_public_read"
  on storage.objects for select
  using (bucket_id = 'branding');

create policy "branding_admin_write"
  on storage.objects for insert
  with check (bucket_id = 'branding' and public.is_admin());

create policy "branding_admin_update"
  on storage.objects for update
  using (bucket_id = 'branding' and public.is_admin());

create policy "branding_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'branding' and public.is_admin());

-- ----------------------------------------------------------------------------
-- user-avatars
-- Public read (avatars appear on public reviews). Each authenticated user
-- may only write to their OWN folder, enforced by requiring the object's
-- path to start with the user's own uid — e.g. "{uid}/profile.webp".
-- Staff can manage any avatar (moderation).
-- ----------------------------------------------------------------------------

create policy "user_avatars_public_read"
  on storage.objects for select
  using (bucket_id = 'user-avatars');

create policy "user_avatars_owner_write"
  on storage.objects for insert
  with check (
    bucket_id = 'user-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "user_avatars_owner_update"
  on storage.objects for update
  using (
    bucket_id = 'user-avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "user_avatars_owner_delete"
  on storage.objects for delete
  using (
    bucket_id = 'user-avatars'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.is_staff()
    )
  );
