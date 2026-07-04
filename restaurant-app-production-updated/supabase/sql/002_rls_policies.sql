-- ============================================================================
-- 002_rls_policies.sql
-- ----------------------------------------------------------------------------
-- Row Level Security policies for every table in prisma/schema.prisma.
-- Run in the Supabase SQL Editor after 001_auth_trigger.sql.
--
-- Design principle used throughout: the public site takes reservations,
-- orders, reviews, contact messages, and newsletter signups from
-- UNAUTHENTICATED visitors (matching the existing frontend, which has no
-- login gate on any of these forms). So the `anon` role is granted INSERT
-- on those tables, but never SELECT/UPDATE/DELETE beyond what a record's
-- owner can prove (matching email, or an authenticated session). Staff
-- roles (ADMIN/SUPER_ADMIN/MANAGER/STAFF) get broad read/write access via
-- the helper functions below. The service role (used by Prisma directly,
-- and by lib/supabase/admin.ts) bypasses RLS entirely by design and is not
-- represented in these policies at all.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Helper functions
-- ----------------------------------------------------------------------------

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role::text from public.users where id = auth.uid();
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role in ('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'STAFF')
     from public.users where id = auth.uid()),
    false
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select role in ('SUPER_ADMIN', 'ADMIN')
     from public.users where id = auth.uid()),
    false
  );
$$;

-- ----------------------------------------------------------------------------
-- USERS
-- ----------------------------------------------------------------------------
alter table public.users enable row level security;

create policy "users_select_own_or_staff"
  on public.users for select
  using (id = auth.uid() or public.is_staff());

-- Customers may update their own profile; role/is_active changes by a
-- non-staff caller are blocked by the trigger below, not by this policy,
-- since RLS alone cannot compare NEW vs OLD column values.
create policy "users_update_own_or_staff"
  on public.users for update
  using (id = auth.uid() or public.is_staff())
  with check (id = auth.uid() or public.is_staff());

-- No public INSERT policy: rows are created only by the auth trigger
-- (001_auth_trigger.sql, runs as security definer) or by staff via the
-- admin client. No DELETE policy: user deletion is a soft-delete
-- (deletedAt) performed by staff through the service role.

create or replace function public.prevent_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_staff() then
    return new;
  end if;

  if new.role is distinct from old.role or new.is_active is distinct from old.is_active then
    raise exception 'You do not have permission to change role or active status.';
  end if;

  return new;
end;
$$;

drop trigger if exists prevent_users_privilege_escalation on public.users;
create trigger prevent_users_privilege_escalation
  before update on public.users
  for each row
  execute function public.prevent_privilege_escalation();

-- ----------------------------------------------------------------------------
-- MENU (public read; staff write) — not explicitly requested but required
-- for the existing Menu page to function once it reads from the database.
-- ----------------------------------------------------------------------------
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;

create policy "menu_categories_public_read"
  on public.menu_categories for select
  using (is_active = true and deleted_at is null);

create policy "menu_categories_staff_all"
  on public.menu_categories for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "menu_items_public_read"
  on public.menu_items for select
  using (is_available = true and deleted_at is null);

create policy "menu_items_staff_all"
  on public.menu_items for all
  using (public.is_staff())
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- GALLERY
-- ----------------------------------------------------------------------------
alter table public.gallery_images enable row level security;

create policy "gallery_public_read"
  on public.gallery_images for select
  using (is_active = true and deleted_at is null);

create policy "gallery_staff_all"
  on public.gallery_images for all
  using (public.is_staff())
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- CHEFS / TIMELINE / AWARDS (About page content — public read, staff write)
-- ----------------------------------------------------------------------------
alter table public.chefs enable row level security;
alter table public.timeline_events enable row level security;
alter table public.awards enable row level security;

create policy "chefs_public_read" on public.chefs for select using (is_active = true and deleted_at is null);
create policy "chefs_staff_all" on public.chefs for all using (public.is_staff()) with check (public.is_staff());

create policy "timeline_public_read" on public.timeline_events for select using (is_active = true);
create policy "timeline_staff_all" on public.timeline_events for all using (public.is_staff()) with check (public.is_staff());

create policy "awards_public_read" on public.awards for select using (is_active = true);
create policy "awards_staff_all" on public.awards for all using (public.is_staff()) with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- REVIEWS
-- ----------------------------------------------------------------------------
alter table public.reviews enable row level security;

-- Public can only ever see approved + featured content — never the
-- moderation queue.
create policy "reviews_public_read_approved"
  on public.reviews for select
  using (is_approved = true and deleted_at is null);

-- Anyone (including guests) may submit a review; it lands unapproved
-- (enforced by the trigger below, not trusted from client input).
create policy "reviews_public_insert"
  on public.reviews for insert
  with check (true);

create or replace function public.force_review_unapproved()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_staff() then
    new.is_approved := false;
    new.is_featured := false;
  end if;
  return new;
end;
$$;

drop trigger if exists force_review_unapproved_trigger on public.reviews;
create trigger force_review_unapproved_trigger
  before insert on public.reviews
  for each row
  execute function public.force_review_unapproved();

create policy "reviews_staff_all"
  on public.reviews for all
  using (public.is_staff())
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- OFFERS
-- ----------------------------------------------------------------------------
alter table public.offers enable row level security;

create policy "offers_public_read_active"
  on public.offers for select
  using (
    is_active = true
    and deleted_at is null
    and (valid_from is null or valid_from <= now())
    and (valid_to is null or valid_to >= now())
  );

create policy "offers_staff_all"
  on public.offers for all
  using (public.is_staff())
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- RESERVATIONS
-- ----------------------------------------------------------------------------
alter table public.reservations enable row level security;

-- Anyone (including guests) can request a reservation.
create policy "reservations_public_insert"
  on public.reservations for insert
  with check (true);

-- A signed-in customer sees their own reservations; staff see all.
create policy "reservations_select_own_or_staff"
  on public.reservations for select
  using (user_id = auth.uid() or public.is_staff());

-- Only staff change status/assignment; a customer-facing "cancel my
-- booking" flow (Phase 5) would use a dedicated Server Action running as
-- the service role with its own ownership check, not a direct RLS update,
-- since guest reservations have no auth.uid() to match against.
create policy "reservations_staff_update"
  on public.reservations for update
  using (public.is_staff())
  with check (public.is_staff());

create policy "reservations_staff_delete"
  on public.reservations for delete
  using (public.is_staff());

-- ----------------------------------------------------------------------------
-- ORDERS / ORDER ITEMS / PAYMENTS
-- ----------------------------------------------------------------------------
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;

create policy "orders_public_insert"
  on public.orders for insert
  with check (true);

create policy "orders_select_own_or_staff"
  on public.orders for select
  using (user_id = auth.uid() or public.is_staff());

create policy "orders_staff_update"
  on public.orders for update
  using (public.is_staff())
  with check (public.is_staff());

-- Order items/payments are only ever accessed through their parent order,
-- so their policies just delegate to it.
create policy "order_items_follow_order"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())
    )
  );

create policy "order_items_insert_with_order"
  on public.order_items for insert
  with check (
    exists (select 1 from public.orders o where o.id = order_id)
  );

create policy "order_items_staff_write"
  on public.order_items for all
  using (public.is_staff())
  with check (public.is_staff());

create policy "payments_follow_order"
  on public.payments for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_staff())
    )
  );

create policy "payments_staff_write"
  on public.payments for all
  using (public.is_staff())
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- CONTACT MESSAGES
-- ----------------------------------------------------------------------------
alter table public.contact_messages enable row level security;

create policy "contact_messages_public_insert"
  on public.contact_messages for insert
  with check (true);

-- No public SELECT policy at all: contact messages are only ever readable
-- by staff, never by the sender re-fetching their own message.
create policy "contact_messages_staff_all"
  on public.contact_messages for all
  using (public.is_staff())
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- NEWSLETTER SUBSCRIBERS
-- ----------------------------------------------------------------------------
alter table public.newsletter_subscribers enable row level security;

create policy "newsletter_public_insert"
  on public.newsletter_subscribers for insert
  with check (true);

-- No public SELECT: prevents enumerating subscriber emails. Unsubscribe
-- flows (Phase 6) go through a Server Action using the service role and a
-- signed token, not a direct client-side RLS update.
create policy "newsletter_staff_all"
  on public.newsletter_subscribers for all
  using (public.is_staff())
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- SETTINGS (public read of business info; only SUPER_ADMIN/ADMIN write)
-- ----------------------------------------------------------------------------
alter table public.settings enable row level security;

create policy "settings_public_read"
  on public.settings for select
  using (true);

create policy "settings_admin_write"
  on public.settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- AUDIT LOG / NOTIFICATION LOG (staff read-only; writes are service-role only)
-- ----------------------------------------------------------------------------
alter table public.audit_logs enable row level security;
alter table public.notification_logs enable row level security;

create policy "audit_logs_staff_read"
  on public.audit_logs for select
  using (public.is_staff());

create policy "notification_logs_staff_read"
  on public.notification_logs for select
  using (public.is_staff());

-- No insert/update/delete policies on either table: application code
-- writes to them exclusively via the service role (lib/supabase/admin.ts
-- or Prisma directly), which bypasses RLS. This keeps these logs
-- effectively append-only and tamper-evident from the anon/authenticated
-- roles' perspective.
