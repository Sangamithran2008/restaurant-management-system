-- ============================================================================
-- 004_restaurant_tables.sql
-- ----------------------------------------------------------------------------
-- Phase 5 addition. Run after 001-003 and after `prisma migrate deploy` has
-- created the `restaurant_tables` table (RestaurantTable model).
--
-- Same read/write shape as menu_categories/gallery_images etc.: public can
-- read active tables (harmless — table labels/capacities aren't sensitive,
-- and the reservation form's availability check runs server-side anyway,
-- but public SELECT keeps a future "select your table" UI possible without
-- another migration), staff manage the inventory.
-- ============================================================================

alter table public.restaurant_tables enable row level security;

create policy "restaurant_tables_public_read"
  on public.restaurant_tables for select
  using (is_active = true);

create policy "restaurant_tables_staff_all"
  on public.restaurant_tables for all
  using (public.is_staff())
  with check (public.is_staff());

-- ----------------------------------------------------------------------------
-- Double-booking guard (defense in depth)
-- ----------------------------------------------------------------------------
-- The Server Action in actions/reservation.actions.ts already picks a free
-- table before inserting, but that check-then-insert has a race window
-- under concurrent requests. This partial unique index is the actual
-- guarantee: Postgres will reject a second reservation for the same table
-- at the same date+time outright, and the Server Action catches that
-- specific constraint violation (Prisma error code P2002) and returns a
-- friendly "just booked, try another time" message instead of a 500.
--
-- Partial (WHERE clause) so cancelled/soft-deleted reservations don't
-- block the slot they no longer occupy — this can't be expressed as a
-- Prisma `@@unique` in schema.prisma (no partial-index support there),
-- hence it lives here instead, same as this project's other
-- database-level invariants.
create unique index if not exists reservations_table_slot_unique
  on public.reservations (table_id, date, time)
  where table_id is not null and status <> 'CANCELLED' and deleted_at is null;
