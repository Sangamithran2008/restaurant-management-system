-- ============================================================================
-- 005_cart_policies.sql — Phase 8 Unit 1 (Cart Persistence)
-- ----------------------------------------------------------------------------
-- Defense-in-depth beneath Prisma, same as every other table's policies in
-- 002_rls_policies.sql — Prisma (actions/cart.actions.ts) is the real access
-- boundary and bypasses RLS, but these policies mean a cart is still
-- unreadable/unwritable by anyone but its owner even if that boundary were
-- ever bypassed (e.g. a future direct-from-browser Supabase query).
--
-- Unlike orders/reservations, there is no "public_insert" or "staff" policy
-- here: a cart is never created by a guest at the database level (guest
-- carts live only in browser localStorage, see cart-context.tsx) and staff
-- have no operational reason to read a customer's in-progress cart the way
-- they do a placed Order.
-- ============================================================================

alter table public.carts enable row level security;
alter table public.cart_items enable row level security;

create policy "carts_owner_all"
  on public.carts for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- cart_items are only ever accessed through their parent cart, so the
-- policy just delegates to it — same pattern as order_items_follow_order.
create policy "cart_items_follow_cart"
  on public.cart_items for all
  using (
    exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid())
  )
  with check (
    exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid())
  );
