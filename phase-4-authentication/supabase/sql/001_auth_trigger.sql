-- ============================================================================
-- 001_auth_trigger.sql
-- ----------------------------------------------------------------------------
-- Keeps public.users (Prisma's User model) in sync with Supabase's internal
-- auth.users table. Run this once in the Supabase SQL Editor (or via
-- `supabase db push` if you're using the Supabase CLI with a linked
-- project) AFTER `prisma migrate deploy` has created the `users` table.
--
-- Why this exists: Supabase Auth owns signup/login/password and writes to
-- auth.users, a schema Prisma does not and should not manage. Our
-- application data (roles, profile info) lives in public.users instead, so
-- every table in prisma/schema.prisma can have a normal foreign key to it.
-- This trigger is what keeps the two in lockstep the moment a person signs
-- up, so application code never has to remember to create the profile row
-- itself.
-- ============================================================================

-- Runs after every new row in auth.users (i.e. every signup, including
-- email/password, magic link, and OAuth).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email, name, role, email_verified, created_at, updated_at)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'name', null),
    'CUSTOMER',
    new.email_confirmed_at is not null,
    now(),
    now()
  )
  on conflict (id) do nothing; -- safety net if this ever fires twice for the same user

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Keeps public.users.email_verified and last_login_at current whenever
-- Supabase updates the underlying auth record (e.g. on email confirmation
-- or sign-in).
create or replace function public.handle_user_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.users
  set
    email = new.email,
    email_verified = (new.email_confirmed_at is not null),
    last_login_at = new.last_sign_in_at,
    updated_at = now()
  where id = new.id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_updated on auth.users;
create trigger on_auth_user_updated
  after update on auth.users
  for each row
  execute function public.handle_user_update();
