# Phase 7 Unit 3 — Admin Offer Management — Deliverable Report

## Scope confirmation
Implemented **only** Phase 7 Unit 3 (Offer/Coupon admin CRUD). No other phase or unit work was started. This scope was confirmed with the user before implementation, since neither the uploaded ZIP nor `CURRENT_PROJECT_STATE.md` defines a roadmap for what "Phase 7 Unit 3" is — the state doc explicitly says Unit 3+ is "not inspected" and only speculates on candidates. The user selected **Offers admin CRUD** over the alternative (an `/admin/dashboard` landing page).

## Pre-implementation verification (from code, not docs)

| Module | Status before this unit |
|---|---|
| Authentication | ✅ Complete (unchanged) |
| RBAC | ✅ Complete (unchanged) |
| Reservation Backend | ✅ Complete (unchanged) |
| Contact Backend | ✅ Complete (unchanged) |
| Admin Menu Management | ✅ Complete (unchanged — Phase 7 Unit 2) |
| Offers Backend | 🟡 Partial — `Offer` Prisma model exists; `components/offer-card.tsx`, `components/offers/countdown.tsx`, `components/offers/coupon-card.tsx`, and `app/offers/page.tsx` exist for **public display only**, and that public page reads from the static array in `lib/restaurant-data.ts`, **not** from the `Offer` table. No admin CRUD actions existed anywhere in the repo. |
| Everything else (Ordering, Payment, Cart persistence, Reviews moderation, Newsletter actions, Analytics, `/admin/dashboard`) | Unchanged from `CURRENT_PROJECT_STATE.md` §4 — not touched by this unit |

## What this unit built
All items mirroring the exact shape of Phase 7 Unit 2 (Admin Menu Management), reusing existing architecture with no new libraries:

- **Offer List** — `app/(admin)/admin/offers/page.tsx`, paginated table.
- **Search** — title/code/description, case-insensitive (`search` query param).
- **Discount Type Filter** — Percentage / Fixed.
- **Active/Inactive Filter** (`activeState`) — reflects `Offer.isActive`, the business toggle, kept distinct from soft-delete.
- **Featured Filter** — Featured / Not Featured.
- **Status Filter** (soft-delete bin) — Active / Deleted, needed to reach and restore deleted rows.
- **Create / Edit** — `app/(admin)/admin/offers/new/page.tsx`, `app/(admin)/admin/offers/[id]/edit/page.tsx`, both backed by `actions/offer.actions.ts`.
- **Soft Delete / Restore / Toggle Active / Toggle Featured** — one-click row actions: `deleteOfferAction`, `restoreOfferAction`, `toggleOfferActiveAction`, `toggleOfferFeaturedAction`.
- **Validation** — `lib/validations/offer.schema.ts`, client (React Hook Form + Zod resolver) and server (re-validated in every Server Action), including cross-field checks (percentage discount ≤ 100, `validTo` ≥ `validFrom`).
- **Server Actions** — `actions/offer.actions.ts`, following the exact `ActionResult<T>` / `'use server'` / Zod-then-Prisma shape used by `menu.actions.ts` / `reservation.actions.ts` / `contact.actions.ts`.
- **RBAC** — new `OFFER_MANAGE_ROLES` constant (`lib/auth/rbac.ts`), same trio (`SUPER_ADMIN`, `ADMIN`, `MANAGER`) as `MENU_MANAGE_ROLES` / `RESERVATION_DELETE_ROLES` / `CONTACT_MANAGE_ROLES`. Every action calls `requireRole(OFFER_MANAGE_ROLES)`.
- **Audit Logging** — every mutation (`OFFER_CREATED`, `OFFER_UPDATED`, `OFFER_MARKED_ACTIVE`/`_INACTIVE`, `OFFER_FEATURED`/`_UNFEATURED`, `OFFER_DELETED`, `OFFER_RESTORED`) writes an `AuditLog` row in the same DB transaction as the mutation, matching `deleteMenuItemAction`.
- **`usedCount` shown read-only** on the Edit page — it's a system-tracked counter meant to be incremented at checkout once the Ordering module exists; this unit never lets an admin edit it directly, since that number is not admin-facing config, it's derived state.

### Deliberate scope boundary: no image upload, no public wiring
Two things this unit does **not** do, on purpose:

1. **No `offer-images` Storage bucket.** Unlike Menu Unit 2 (which reused an already-provisioned `menu-images` bucket), no `offer-images` bucket exists in `supabase/sql/003_storage_buckets.sql`. Provisioning a new bucket is a storage/migration change, which conflicts with this project's "reuse existing architecture, no new infrastructure" constraint. `Offer.imageUrl` is instead exposed as a plain URL text field in the Create/Edit forms — the admin pastes a URL to an already-hosted image, the same way `offer.image` is a plain string in the current `lib/restaurant-data.ts` seed data. If admin image upload for offers becomes a real requirement, provisioning an `offer-images` bucket (mirroring `menu-images`'s policies exactly) is a clean, isolated follow-up.
2. **`app/offers/page.tsx` (the public offers page) was not touched**, and does not read from the `Offer` table — it still reads the static `offers` array in `lib/restaurant-data.ts`. This mirrors how Phase 7 Unit 2 only built the *admin* menu module because the *public* menu page had already been wired to the DB in an earlier, separate unit. No equivalent "public Offers DB wiring" unit has happened yet for Offers, so wiring `app/offers/page.tsx` to read live `Offer` rows was treated as out of scope here, not a Unit 3 requirement. See Known Limitations.

## Files created
- `lib/validations/offer.schema.ts`
- `actions/offer.actions.ts`
- `components/offers/offer-form-fields.tsx`
- `components/offers/admin-offer-create-form.tsx`
- `components/offers/admin-offer-edit-form.tsx`
- `components/offers/admin-offer-row-actions.tsx`
- `app/(admin)/admin/offers/page.tsx`
- `app/(admin)/admin/offers/new/page.tsx`
- `app/(admin)/admin/offers/[id]/edit/page.tsx`
- `PHASE_7_UNIT_3_DELIVERABLE_REPORT.md`

## Files modified
- `lib/auth/rbac.ts` — added `OFFER_MANAGE_ROLES` (additive only, no existing export changed).
- `MASTER_PROJECT_DOCUMENTATION.md` — created (this project had no such file before; `CURRENT_PROJECT_STATE.md` was the prior single-source-of-truth doc — see note in that file below).

## Database / migration / storage changes
- **None.** No `schema.prisma` change, no new migration, no new Storage bucket. Everything reuses the existing `Offer` and `AuditLog` models exactly as already defined.

## Environment variables
- **None new.**

## Security review
- Every Server Action in `actions/offer.actions.ts` calls `requireRole(OFFER_MANAGE_ROLES)` before touching Prisma — no client-sent role is ever trusted, matching the project's established auth model (Prisma + `lib/auth/guards.ts` is the real boundary; Supabase RLS is defense-in-depth beneath it, per `CURRENT_PROJECT_STATE.md` §6).
- `imageUrl` is validated server-side with `z.string().url()`, so a malformed or non-URL value can never reach the DB — but note this is a plain URL field, not an upload, so nothing prevents an admin from pointing it at an arbitrary external host. That's an accepted tradeoff of not provisioning a new Storage bucket in this unit (see above); it's the same trust level already implicit in `lib/restaurant-data.ts`'s static `image` strings.
- `code` is coerced to uppercase and constrained to `[A-Z0-9_-]` server-side, so it can't be used to inject anything unexpected into the unique index or downstream coupon-redemption logic (once that exists).

## Known limitations
- **`Offer.code` is a single global `@unique` column with no partial-uniqueness on `deletedAt IS NULL`** (identical shape to `MenuItem.slug`, called out as a known limitation in `PHASE_7_UNIT_2_DELIVERABLE_REPORT.md`). Restoring a soft-deleted offer whose code was reused by a newer offer in the meantime will hit a P2002 conflict. Pre-existing schema shape, not changed by this unit, per "do not change architecture."
- **`usedCount` is never incremented by anything yet** — there is no Ordering/checkout flow in this codebase (per `CURRENT_PROJECT_STATE.md` §4, Ordering is schema-only). The Edit page shows `usedCount` as read-only informational text; it will start moving once an Ordering unit wires up coupon redemption.
- **The public `/offers` page does not read from the `Offer` table** — offers created/edited here are visible in `/admin/offers` but will **not** appear on the public site until a future "public Offers DB wiring" unit repeats what Phase 7 Unit 1 (implied) did for menu — i.e., a `lib/offers/queries.ts` read layer and a rewrite of `app/offers/page.tsx` to consume it instead of `lib/restaurant-data.ts`. This was treated as its own unit of work, not part of "Offers admin CRUD," to keep this unit's diff minimal and reviewable, matching the project's stated "do not modify unrelated modules" constraint.
- **No `offer-images` Storage bucket** — see "Deliberate scope boundary" above. `imageUrl` is a plain text URL field only.
- `next.config.mjs` has `typescript.ignoreBuildErrors: true` — a real `next build`/`tsc --noEmit` should still be run in an environment with network access (this sandbox has none, same limitation noted in Unit 2's report) before merging.

## Testing checklist (manual, since this sandbox has no network to run `pnpm install`)
1. `pnpm install && pnpm db:generate` (needs network — not available in this environment).
2. Sign in as `MANAGER`/`ADMIN`/`SUPER_ADMIN` → `/admin/offers` loads, list renders.
3. Sign in as plain `STAFF` → `/admin/offers` renders (clears the outer layout) but `/admin/offers/new` and `/admin/offers/[id]/edit` redirect to `/unauthorized` (tighter `OFFER_MANAGE_ROLES` check).
4. Create an offer with a PERCENTAGE discount > 100 → client and server both reject with a field-level error on `discountValue`.
5. Create an offer with `validTo` before `validFrom` → rejected with a field-level error on `validTo`.
6. Create a valid offer → appears in list, `AuditLog` row `OFFER_CREATED` written.
7. Toggle Active / Featured from row actions → list updates immediately (`router.refresh()`), `AuditLog` rows written.
8. Edit the offer, change its code to one already in use by another active offer → server returns a field-level "Code must be unique" error.
9. Delete → offer disappears from "Active" filter, appears under "Deleted".
10. Restore → offer reappears under "Active" with `isActive` still `false` until explicitly toggled back on.
11. Confirm `/offers` (the public page) is unaffected — it still renders the static `lib/restaurant-data.ts` offers regardless of what's created/edited/deleted in `/admin/offers`, per the documented scope boundary above.

## Next recommended work
Per the same "not started, not previewed" boundary this unit itself was given: **Phase 7 Unit 4** is undefined by any roadmap present in this repo. Reasonable next candidates surfaced by this session's `CURRENT_PROJECT_STATE.md` gap list:
- Public Offers DB wiring (rewrite `app/offers/page.tsx` to read live `Offer` rows — see Known Limitations above).
- The `/admin/dashboard` landing page (`roleHomePath()` in `lib/auth/rbac.ts` already routes admins there; it still 404s).
- Reviews admin moderation CRUD (same shape as this unit and Unit 2: model + public display exist, no admin write path).

## Recommended commit message
```
feat(admin): add Phase 7 Unit 3 — Admin Offer Management

- Add Offer CRUD (create/edit/soft-delete/restore/toggle active/toggle
  featured) under /admin/offers, gated by OFFER_MANAGE_ROLES
- Add search/discount-type/active/featured/status filtering + pagination
  to the admin offers list, mirroring the admin menu management UX
- Audit-log every mutation via the existing AuditLog model
- imageUrl is a plain URL field (no new Storage bucket provisioned)
- No schema, migration, or environment variable changes
- Public /offers page is unchanged and still reads static seed data —
  not wired to the Offer table in this unit
```
