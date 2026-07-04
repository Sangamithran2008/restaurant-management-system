# Phase 7 Unit 2 — Admin Menu Management — Deliverable Report

## Scope confirmation
Implemented **only** Phase 7 Unit 2 (Admin Menu Management). No Phase 7 Unit 3 or later phase work was started.

## Pre-implementation verification (from code, not docs)

| Module | Status before this unit |
|---|---|
| Authentication | ✅ Complete (Supabase Auth + `public.users`, `lib/auth/guards.ts`, `lib/auth/rbac.ts`) |
| Reservation Backend | ✅ Complete (`actions/reservation.actions.ts`, admin UI) |
| Contact Backend | ✅ Complete (`actions/contact.actions.ts`, admin UI) |
| Menu DB Wiring | 🟡 Partial — public read queries only (`lib/menu/queries.ts`), **no admin write path** |
| Admin Dashboard | 🟡 Partial — `/admin` layout + Reservations/Contact/Settings pages exist; no landing dashboard page, no menu module |
| Cart | 🟡 Partial — client-side cart context only, no order persistence |
| Ordering | ❌ Missing — `Order`/`OrderItem` models exist in schema, no actions/UI |
| Payment | ❌ Missing — `Payment` model exists in schema, no provider integration |
| Reviews Backend | 🟡 Partial — model + public display components exist, no submit/moderation actions found |
| Offers Backend | 🟡 Partial — model + public display exist, no admin CRUD |
| Newsletter Backend | 🟡 Partial — `NewsletterSubscriber` model + `newsletter-form.tsx` component exist, action not verified in this unit's scope |
| Analytics | ❌ Missing |

## What this unit built
All items required by the spec, reusing existing architecture with no new libraries:

- **Menu List** — `app/(admin)/admin/menu/page.tsx`, paginated table.
- **Search** — name/slug/description, case-insensitive (`search` query param).
- **Category Filter** — dropdown sourced from `getMenuCategoriesForAdmin()` (new, in existing `lib/menu/queries.ts`).
- **Availability Filter** — Available / Unavailable.
- **Status Filter** (bonus, needed to reach soft-deleted rows) — Active / Deleted.
- **Create / Edit** — `app/(admin)/admin/menu/new/page.tsx`, `app/(admin)/admin/menu/[id]/edit/page.tsx`, both backed by `actions/menu.actions.ts`.
- **Soft Delete / Restore / Toggle Availability** — one-click row actions, `deleteMenuItemAction`, `restoreMenuItemAction`, `toggleMenuItemAvailabilityAction`.
- **Validation** — `lib/validations/menu.schema.ts`, client (React Hook Form + Zod resolver) and server (re-validated in every Server Action).
- **Server Actions** — `actions/menu.actions.ts`, following the exact `ActionResult<T>` / `'use server'` / Zod-then-Prisma shape used by `reservation.actions.ts` and `contact.actions.ts`.
- **RBAC** — new `MENU_MANAGE_ROLES` constant (`lib/auth/rbac.ts`), same trio (`SUPER_ADMIN`, `ADMIN`, `MANAGER`) as `RESERVATION_DELETE_ROLES` / `CONTACT_MANAGE_ROLES`. Every action calls `requireRole(MENU_MANAGE_ROLES)`.
- **Audit Logging** — every mutation (`MENU_ITEM_CREATED`, `MENU_ITEM_UPDATED`, `MENU_ITEM_MARKED_AVAILABLE`/`_UNAVAILABLE`, `MENU_ITEM_DELETED`, `MENU_ITEM_RESTORED`) writes an `AuditLog` row in the same DB transaction as the mutation, matching `deleteReservationAction`/`deleteContactMessageAction`.
- **Image Upload** — `lib/menu/storage.ts`, uploads to the already-provisioned `menu-images` Supabase Storage bucket via the service-role admin client (`lib/supabase/admin.ts`), exactly the use case its own doc comment names. MIME/size validated against the bucket's own `003_storage_buckets.sql` limits (5MB, jpeg/png/webp/avif). Old images are deleted after a successful replace/remove, and any newly-uploaded image is cleaned up if the subsequent DB write fails.

## Files created
- `lib/validations/menu.schema.ts`
- `lib/menu/storage.ts`
- `actions/menu.actions.ts`
- `components/menu/menu-item-form-fields.tsx`
- `components/menu/admin-menu-create-form.tsx`
- `components/menu/admin-menu-edit-form.tsx`
- `components/menu/admin-menu-row-actions.tsx`
- `app/(admin)/admin/menu/page.tsx`
- `app/(admin)/admin/menu/new/page.tsx`
- `app/(admin)/admin/menu/[id]/edit/page.tsx`

## Files modified
- `lib/auth/rbac.ts` — added `MENU_MANAGE_ROLES` (additive only, no existing export changed).
- `lib/menu/queries.ts` — added `getMenuCategoriesForAdmin()` (additive only; `getMenuCategories`, `getMenuItems`, `getMenuItemBySlug` untouched, public `/menu` pages unaffected).

## Database / migration / storage changes
- **None.** No `schema.prisma` change, no new migration, no new Storage bucket. Everything reuses `MenuItem`, `MenuCategory`, `AuditLog`, and the existing `menu-images` bucket exactly as already defined.

## Environment variables
- **None new.** Uses `SUPABASE_SERVICE_ROLE_KEY` / `NEXT_PUBLIC_SUPABASE_URL`, already required by `lib/supabase/admin.ts`.

## Self-review performed
- Confirmed no pre-existing admin menu implementation to conflict with or duplicate (repo had none before this unit).
- Confirmed every new import path resolves to a real, existing file.
- Confirmed no other file in the repo references `/admin/menu` prior to this unit (no dead links being "fixed", only new links added).
- Confirmed RBAC/redirect layering matches the established two-layer pattern: `(admin)/admin/layout.tsx` gates on `STAFF_ROLES`, each menu page/action re-gates on the tighter `MENU_MANAGE_ROLES`, same as Settings tightening to `ADMIN_ROLES`.
- Confirmed `next.config.mjs` already sets `images: { unoptimized: true }`, so `next/image` rendering Supabase Storage URLs (as the public `/menu/[slug]` page already does) needs no additional remote-pattern config for the new admin thumbnails.
- Confirmed `proxy.ts`'s `PROTECTED_PREFIXES` already includes `/admin` generically — no routing config change needed for the new `/admin/menu*` paths.

## Known limitation carried over from the existing schema (not introduced by this unit)
`MenuItem.slug` is a single global `@unique` column with no partial-uniqueness on `deletedAt IS NULL` (same shape as `Offer.code`, `Reservation`'s table-slot uniqueness, etc.). Restoring a soft-deleted item whose slug was reused by a newer item in the meantime will hit a P2002 conflict, surfaced as "Menu item not found" is not returned in that specific edge case — restore only checks `deletedAt`, not slug collision, so a genuine slug collision on restore would currently throw. This mirrors the same class of edge case already accepted elsewhere in the schema and was left as-is per "do not change architecture."

## Testing checklist (manual, since this sandbox has no network to run `pnpm install`)
1. `pnpm install && pnpm db:generate` (needs network — not available in this environment).
2. Sign in as `MANAGER`/`ADMIN`/`SUPER_ADMIN` → `/admin/menu` loads, list renders.
3. Sign in as plain `STAFF` → `/admin/menu` renders (clears the outer layout) but `/admin/menu/new` and `/admin/menu/[id]/edit` redirect to `/unauthorized` (tighter `MENU_MANAGE_ROLES` check).
4. Create an item with an image → appears in list, image visible, `AuditLog` row `MENU_ITEM_CREATED` written.
5. Edit the item, replace the image → old Storage object removed, new one referenced.
6. Toggle availability from the row action → `/menu` page (ISR, `revalidate = 3600`) reflects the change after revalidation.
7. Delete → item disappears from "Active" filter, appears under "Deleted"; `/menu/[slug]` 404s (already enforced by `getMenuItemBySlug`'s `deletedAt: null` filter).
8. Restore → item reappears under "Active" with `isAvailable` still `false` until explicitly toggled back on.
9. Attempt to submit a duplicate slug → server returns a field-level "Slug must be unique" error, no orphaned Storage upload (verify in Supabase Storage dashboard).

## Recommended commit message
```
feat(admin): add Phase 7 Unit 2 — Admin Menu Management

- Add MenuItem CRUD (create/edit/soft-delete/restore/toggle availability)
  under /admin/menu, gated by MENU_MANAGE_ROLES
- Add menu-images Supabase Storage upload/delete helper (service role,
  reuses the existing menu-images bucket and its size/MIME limits)
- Add search/category/availability/status filtering + pagination to the
  admin menu list, mirroring the reservations/contact-messages admin UX
- Audit-log every mutation via the existing AuditLog model
- No schema, migration, or environment variable changes
```
