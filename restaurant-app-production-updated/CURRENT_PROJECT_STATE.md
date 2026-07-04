# CURRENT_PROJECT_STATE.md
_Single source of truth for this codebase. Generated from the actual source tree, not from prior chat history or prior docs. Any future AI assistant (Claude, ChatGPT, Gemini, Cursor, Windsurf, etc.) should be able to continue development from this file alone plus the repo itself._

Last verified against repository contents on: this session (Phase 7 Unit 3 complete).

---

## 1. Project Overview

**Maison Doré** — a luxury restaurant web application: public marketing site (home, menu, gallery, about, offers, reviews, reservations, contact) plus an admin back-office for staff to manage reservations, contact messages, the menu, and (as of this unit) offers/coupons. Built on Next.js App Router with Supabase for auth/storage and Prisma/Postgres for application data.

## 2. Technology Stack

- **Framework**: Next.js 16.2.6 (App Router), React 19
- **Language**: TypeScript 5.7
- **Database**: PostgreSQL via Supabase, accessed through Prisma 6.3 (`@prisma/client`)
- **Auth**: Supabase Auth (`@supabase/ssr`, `@supabase/supabase-js`), with `public.users` as the authoritative role table (see §6)
- **Storage**: Supabase Storage (5 buckets — see §15)
- **Styling**: Tailwind CSS 4, `class-variance-authority`, `tailwind-merge`, `clsx`
- **UI primitives**: `@base-ui/react`, `shadcn` (component scaffolding), `lucide-react` icons, `framer-motion`
- **Forms**: `react-hook-form` + `@hookform/resolvers/zod`, validated with `zod`
- **Analytics**: `@vercel/analytics`
- **Package manager**: pnpm (`pnpm-lock.yaml` present)
- **Build note**: `next.config.mjs` sets `typescript: { ignoreBuildErrors: true }` and `images: { unoptimized: true }` — deliberate project-level choices already in place before this unit.

## 3. Folder Structure

```
repo/
├── actions/                     # 'use server' Server Actions, one file per domain
│   ├── auth.actions.ts
│   ├── contact.actions.ts
│   ├── reservation.actions.ts
│   ├── menu.actions.ts          # Phase 7 Unit 2
│   └── offer.actions.ts         # NEW — Phase 7 Unit 3
├── app/
│   ├── (account)/account/...    # authenticated customer area
│   ├── (admin)/admin/           # staff/admin area — see §12
│   │   ├── contact-messages/
│   │   ├── menu/                # Phase 7 Unit 2
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   ├── offers/              # NEW — Phase 7 Unit 3
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [id]/edit/page.tsx
│   │   ├── reservations/
│   │   ├── settings/
│   │   └── layout.tsx           # requireRole(STAFF_ROLES) gate for everything under /admin
│   ├── (auth)/                  # login/signup/forgot-password/verify-email
│   ├── auth/confirm/route.ts    # Supabase email-confirmation callback
│   ├── about/, contact/, gallery/, menu/, offers/, reviews/, reservation/,
│   │   privacy/, terms/, unauthorized/  # public pages
│   ├── layout.tsx, page.tsx, not-found.tsx, globals.css
├── components/
│   ├── auth/, cart/, contact/, gallery/, home/, legal/, motion/,
│   │   reservation/, reviews/, ui/
│   ├── menu/                    # public + admin (Phase 7 Unit 2) — see §10
│   └── offers/                  # public (countdown, coupon-card) + admin
│                                 #   (Phase 7 Unit 3, NEW) — see §10
├── contexts/auth-context.tsx
├── lib/
│   ├── auth/                    # guards.ts, rbac.ts
│   ├── contact/notifications.ts
│   ├── menu/                    # queries.ts (extended), storage.ts (Phase 7 Unit 2)
│   ├── reservation/              # availability.ts, hours.ts
│   ├── supabase/                # admin.ts, client.ts, server.ts, middleware.ts, types.ts
│   ├── validations/              # auth.schema.ts, contact.schema.ts, reservation.schema.ts,
│   │                              #   menu.schema.ts (Phase 7 Unit 2), offer.schema.ts (NEW)
│   ├── prisma.ts, rate-limit.ts, restaurant-data.ts, utils.ts
├── prisma/schema.prisma, prisma/seed.ts
├── public/ (static assets, placeholders)
├── supabase/sql/ (4 numbered SQL migrations — see §15)
├── proxy.ts                      # Next.js 16 "middleware" (renamed convention)
├── next.config.mjs, package.json, tsconfig.json, components.json, postcss.config.mjs
└── .env.example
```

## 4. Implemented Modules (verified from source, not assumed)

| Module | Status | Evidence |
|---|---|---|
| Authentication | ✅ Complete | `actions/auth.actions.ts`, `contexts/auth-context.tsx`, `components/auth/*`, `app/(auth)/*`, `app/auth/confirm/route.ts`, `supabase/sql/001_auth_trigger.sql` |
| RBAC / Authorization | ✅ Complete | `lib/auth/rbac.ts`, `lib/auth/guards.ts`, mirrored in `supabase/sql/002_rls_policies.sql` |
| Reservation Backend | ✅ Complete | `actions/reservation.actions.ts`, `lib/reservation/availability.ts`, `lib/reservation/hours.ts`, admin + account UI |
| Contact Backend | ✅ Complete | `actions/contact.actions.ts`, `lib/contact/notifications.ts`, admin UI |
| Menu DB Wiring | ✅ Complete (public read) | `lib/menu/queries.ts` |
| **Admin Menu Management** | ✅ **Complete (Phase 7 Unit 2)** | `actions/menu.actions.ts`, `app/(admin)/admin/menu/**`, `components/menu/admin-*` |
| **Admin Offer Management** | ✅ **Complete (this unit)** | `actions/offer.actions.ts`, `app/(admin)/admin/offers/**`, `components/offers/admin-*` |
| Admin Dashboard (landing page) | 🟡 Partial | `/admin` has no index page; Reservations/Contact Messages/Menu/Offers/Settings exist as sibling routes, no unified dashboard home |
| Cart | 🟡 Partial | `components/cart/cart-context.tsx`, `cart-drawer.tsx`, `add-to-cart-button.tsx` — client-side only, no server persistence, no checkout flow |
| Ordering | ❌ Missing | `Order`/`OrderItem` Prisma models exist; no actions, no UI |
| Payment | ❌ Missing | `Payment` Prisma model + `PaymentProvider`/`PaymentStatus` enums exist; no gateway integration |
| Reviews Backend | 🟡 Partial | `Review` model, `components/review-card.tsx`, `components/reviews/*` (display + form component) exist; no server action file found for submit/moderate in this repository snapshot |
| Offers DB Wiring (admin) | ✅ Complete (admin write path, this unit) | `actions/offer.actions.ts` — full CRUD against the `Offer` table |
| Offers DB Wiring (public) | ❌ Not started | `app/offers/page.tsx` still reads the static `offers` array in `lib/restaurant-data.ts`, not the `Offer` table. See §15 Known Limitations. |
| Newsletter Backend | 🟡 Partial | `NewsletterSubscriber` model, `components/newsletter-form.tsx`, `components/home/newsletter-band.tsx` exist; no dedicated `newsletter.actions.ts` found in this snapshot |
| Analytics | ❌ Missing | Only `@vercel/analytics` package present (page-view analytics), no admin-facing business analytics/reporting |

## 5. Database Schema Overview

Single `prisma/schema.prisma`, PostgreSQL, UUID primary keys, snake_case columns mapped to camelCase fields, `Decimal(10,2)` for money, soft-delete via nullable `deletedAt` on most operational tables.

**Domains / models**:
- **Users & Access**: `User` (role: `UserRole` enum — `SUPER_ADMIN > ADMIN > MANAGER > STAFF > CUSTOMER`)
- **Menu**: `MenuCategory`, `MenuItem` (soft-delete, `isAvailable`, `isPopular`, `spiceLevel`, `tags: String[]`)
- **Content/CMS**: `GalleryImage`, `Chef`, `TimelineEvent`, `Award`
- **Reviews**: `Review` (moderation via `isApproved`)
- **Offers**: `Offer` (`DiscountType`, usage tracking)
- **Reservations**: `RestaurantTable`, `Reservation` (`ReservationStatus`)
- **Ordering**: `Order`, `OrderItem`, `Payment` (`OrderStatus`, `OrderType`, `PaymentProvider`, `PaymentStatus`)
- **Contact/Newsletter**: `ContactMessage` (`ContactMessageStatus`), `NewsletterSubscriber`
- **Settings**: `Settings` (singleton row, fixed well-known id)
- **Audit/Notifications**: `AuditLog`, `NotificationLog` (`NotificationChannel`, `NotificationStatus`)

No migration/schema change was made in Phase 7 Unit 2 (`MenuItem`/`MenuCategory`/`AuditLog` were already sufficient for Admin Menu Management) or in Phase 7 Unit 3 (`Offer`/`AuditLog` were already sufficient for Admin Offer Management).

## 6. Authentication Architecture

- Supabase Auth is the credential store; `public.users` (Prisma `User` model) is the **authoritative source of role/active-status** for the app (not Supabase `user_metadata`), kept in sync via a Postgres trigger (`supabase/sql/001_auth_trigger.sql`).
- `lib/supabase/server.ts` — server client (cookie-bound, per-request), uses `getUser()` (never `getSession()`) for real verification.
- `lib/supabase/client.ts` — browser client, anon key only.
- `lib/supabase/admin.ts` — service-role client, RLS-bypassing, server-only, used for: seed script, Storage uploads/deletes from trusted server code (now including `lib/menu/storage.ts`), Auth admin ops, webhooks.
- `proxy.ts` (Next.js 16's renamed `middleware.ts`) — refreshes the session cookie and does a UX-only redirect for obviously-logged-out visitors on `/account` and `/admin` prefixes. **Not a security boundary** (see its own doc comment re: CVE-2025-29927) — real authorization always happens server-side via `lib/auth/guards.ts`.

## 7. RBAC Architecture

`lib/auth/rbac.ts`:
- `ROLE_RANK` — numeric ordering, `CUSTOMER(0) < STAFF(1) < MANAGER(2) < ADMIN(3) < SUPER_ADMIN(4)`
- `STAFF_ROLES` — all 4 staff-and-above roles (gates the entire `/admin` layout)
- `ADMIN_ROLES` — `SUPER_ADMIN`, `ADMIN` (gates `/admin/settings`)
- `RESERVATION_DELETE_ROLES` — `SUPER_ADMIN`, `ADMIN`, `MANAGER`
- `CONTACT_MANAGE_ROLES` — same trio, for contact message view/status/delete
- **`MENU_MANAGE_ROLES`** — same trio (`SUPER_ADMIN`, `ADMIN`, `MANAGER`) — Phase 7 Unit 2, gates every menu Server Action and the New/Edit pages (the list page itself only requires the outer layout's `STAFF_ROLES`, so plain Staff can view but not mutate)
- **`OFFER_MANAGE_ROLES`** — same trio (`SUPER_ADMIN`, `ADMIN`, `MANAGER`) — **new in this unit**, gates every offer Server Action and the New/Edit pages, same shape as `MENU_MANAGE_ROLES`

`lib/auth/guards.ts` provides `requireUser()`, `requireRole(roles)`, `requireMinimumRole(role)`, `getOptionalUser()`, all backed by a `cache()`-wrapped `getAuthenticatedProfile()` so multiple guards in one request-render tree don't multiply DB/Auth calls.

## 8. Server Actions (by file)

- `actions/auth.actions.ts` — signup/login/logout/password reset/email verification
- `actions/reservation.actions.ts` — create/cancel (customer + guest)/get/list/update-status/delete
- `actions/contact.actions.ts` — submit/get/list/update-status/mark-read/delete
- **`actions/menu.actions.ts`** (Phase 7 Unit 2) — `listMenuItemsAdminAction`, `getMenuItemAdminAction`, `createMenuItemAction`, `updateMenuItemAction`, `toggleMenuItemAvailabilityAction`, `deleteMenuItemAction`, `restoreMenuItemAction`
- **`actions/offer.actions.ts`** (new) — `listOffersAdminAction`, `getOfferAdminAction`, `createOfferAction`, `updateOfferAction`, `toggleOfferActiveAction`, `toggleOfferFeaturedAction`, `deleteOfferAction`, `restoreOfferAction`

All Server Actions share one convention: a `ActionResult<T>` discriminated union (`{success:true,data}` | `{success:false,error,fieldErrors?}`), Zod validation first, `requireRole`/`requireUser` for authorization, Prisma for persistence, `revalidatePath` on mutation.

## 9. Reusable Utilities

- `lib/utils.ts` → `cn()` (clsx + tailwind-merge)
- `lib/prisma.ts` → Prisma client singleton
- `lib/rate-limit.ts` → `checkRateLimit`, `getClientIp` (used by public-facing forms only — reservation/contact submission, not admin actions)
- `lib/reservation/availability.ts`, `lib/reservation/hours.ts` — reservation-domain helpers
- `lib/contact/notifications.ts` — notification queueing (NotificationLog rows, no provider wired yet)
- `lib/menu/queries.ts` — public menu queries (`getMenuCategories`, `getMenuItems`, `getMenuItemBySlug`) plus `getMenuCategoriesForAdmin()` (Phase 7 Unit 2)
- `lib/menu/storage.ts` (Phase 7 Unit 2) — `uploadMenuItemImage(file)`, `deleteMenuItemImage(url)` against the `menu-images` Storage bucket

No equivalent `lib/offers/` folder was added this unit — `actions/offer.actions.ts` talks to Prisma directly (no separate query-layer file was needed, and no Storage helper exists since `Offer.imageUrl` is a plain URL field, not an upload — see §15).

## 10. Reusable UI Components

Notable shared/reused components: `components/ui/button.tsx` (cva-based), `components/page-hero.tsx`, `components/section-heading.tsx`, `components/dish-card.tsx` (exports `VegBadge`/`SpiceLevel`, reused on the public menu detail page), `components/cta-band.tsx`, auth form primitives in `components/auth/auth-ui.tsx`.

Phase 7 Unit 2 (menu admin-only, not used by the public site):
- `components/menu/menu-item-form-fields.tsx` — shared field markup for Create and Edit forms (avoids duplicating the same inputs twice)
- `components/menu/admin-menu-create-form.tsx`, `components/menu/admin-menu-edit-form.tsx` — thin wrappers around the shared fields, each bound to its own Server Action via `useActionState`
- `components/menu/admin-menu-row-actions.tsx` — per-row toggle/edit/delete/restore, same `useTransition` + `router.refresh()` pattern as `admin-reservation-row-actions.tsx` / `contact-message-row-actions.tsx`

New this unit (offers admin-only, not used by the public `/offers` page):
- `components/offers/offer-form-fields.tsx` — shared field markup for Create and Edit forms, same reuse pattern as `menu-item-form-fields.tsx`
- `components/offers/admin-offer-create-form.tsx`, `components/offers/admin-offer-edit-form.tsx` — thin wrappers around the shared fields, each bound to its own Server Action via `useActionState`
- `components/offers/admin-offer-row-actions.tsx` — per-row toggle-active/toggle-featured/edit/delete/restore, same `useTransition` + `router.refresh()` pattern as `admin-menu-row-actions.tsx`

## 11. Implemented Pages (public)

`/`, `/menu`, `/menu/[slug]`, `/about`, `/gallery`, `/offers`, `/reviews`, `/reservation`, `/contact`, `/privacy`, `/terms`, `/unauthorized`, `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/verify-email`.

## 12. Admin Modules (`/admin/*`, gated by `(admin)/admin/layout.tsx` → `requireRole(STAFF_ROLES)`)

| Route | Purpose | Extra role gate |
|---|---|---|
| `/admin/reservations`, `/admin/reservations/[id]` | Reservation management | Delete restricted to `RESERVATION_DELETE_ROLES` |
| `/admin/contact-messages`, `/admin/contact-messages/[id]` | Contact inbox | Whole module restricted to `CONTACT_MANAGE_ROLES` |
| `/admin/settings` | Restaurant settings (currently a stub showing signed-in identity only) | `ADMIN_ROLES` |
| **`/admin/menu`** | Menu list, search/filter/paginate, row actions | Mutations restricted to `MENU_MANAGE_ROLES`; list view itself only needs the outer `STAFF_ROLES` |
| **`/admin/menu/new`** | Create menu item | `MENU_MANAGE_ROLES` |
| **`/admin/menu/[id]/edit`** | Edit menu item | `MENU_MANAGE_ROLES` |
| **`/admin/offers`** | Offer list, search/filter/paginate, row actions | Mutations restricted to `OFFER_MANAGE_ROLES`; list view itself only needs the outer `STAFF_ROLES` |
| **`/admin/offers/new`** | Create offer | `OFFER_MANAGE_ROLES` |
| **`/admin/offers/[id]/edit`** | Edit offer | `OFFER_MANAGE_ROLES` |

No unified `/admin` dashboard landing page exists yet — each module is a sibling route.

## 13. Public Modules

Home page sections (`components/home/*`): hero, featured dishes, specials, chef spotlight, gallery preview, offers preview, testimonials, why-choose-us, newsletter band. Menu explorer with client-side search/filter (`components/menu/menu-explorer.tsx`, unaffected by this unit — it still reads from `getMenuItems()`/`getMenuCategories()`, which continue to filter to available/active items only).

## 14. Architecture Decisions (established, reaffirmed by this unit)

- **Prisma is the real data-access boundary**; Supabase RLS is defense-in-depth beneath it, not the app's primary authorization mechanism (Prisma bypasses RLS).
- **Soft delete everywhere operational data can be removed** — `deletedAt: DateTime?`, never a hard `DELETE`, to protect historical FK integrity (e.g. `OrderItem.menuItemId`).
- **Domain-folder convention** — query/business logic for a domain lives in `lib/<domain>/`, Server Actions in `actions/<domain>.actions.ts`, validation in `lib/validations/<domain>.schema.ts`. Phase 7 Unit 2 followed that exactly for `menu`; this unit followed it for `offer` (validation in `lib/validations/offer.schema.ts`, actions in `actions/offer.actions.ts` — no `lib/offers/` query file was needed since there's no public read layer to share yet, see §15).
- **`ActionResult<T>` convention** for every Server Action, so calling client components render inline errors without try/catch boilerplate.
- **Audit logging** for privileged mutations, written in the same DB transaction as the mutation it records.
- **Service-role Storage access only from trusted server code**, guarded by a prior `requireRole` check in the calling Server Action, never exposed to a Client Component.

## 15. Known Limitations

- No unified admin dashboard landing page.
- Ordering, Payment, Analytics modules are entirely unimplemented (schema-only).
- Reviews have no verified admin CRUD/moderation actions in this snapshot.
- Newsletter has no verified dedicated Server Action file in this snapshot (only the model + a public-facing form component).
- `MenuItem.slug` and `Offer.code` are both globally `@unique` with no partial index scoped to `deletedAt IS NULL` — restoring a soft-deleted row whose slug/code was reused since deletion can hit a unique-constraint conflict. Pre-existing schema shape, not changed by either unit.
- **`Offer.usedCount` is never incremented by anything yet** — there's no Ordering/checkout flow in this codebase to redeem a coupon against. Shown read-only on the Edit page (this unit).
- **The public `/offers` page (`app/offers/page.tsx`) still reads the static `offers` array in `lib/restaurant-data.ts`, not the `Offer` table.** Offers created/edited in `/admin/offers` (this unit) do not yet appear on the public site — that requires a follow-up "public Offers DB wiring" unit (a `lib/offers/queries.ts` read layer + rewriting `app/offers/page.tsx`), mirroring what an earlier, separate unit did for the public `/menu` pages. Deliberately out of scope for "Offers admin CRUD" — see `PHASE_7_UNIT_3_DELIVERABLE_REPORT.md`.
- **No `offer-images` Storage bucket exists** — `Offer.imageUrl` is a plain URL text field in the admin forms (this unit), not a file upload, unlike `MenuItem.imageUrl`. Provisioning a bucket mirroring `menu-images`'s policies is a clean, isolated follow-up if admin image upload becomes a real requirement.
- `next.config.mjs` has `typescript.ignoreBuildErrors: true` — a real `next build`/`tsc --noEmit` should still be run in an environment with network access (this sandbox has none) before merging, per the testing checklists in `PHASE_7_UNIT_2_DELIVERABLE_REPORT.md` and `PHASE_7_UNIT_3_DELIVERABLE_REPORT.md`.

## 16. Coding Conventions

- TypeScript strict-ish, camelCase in app code / snake_case in DB via Prisma `@map`.
- Server Actions: `'use server'` file-level directive, Zod validation first, `requireRole`/`requireUser` second, Prisma third, `revalidatePath` last.
- Client forms: `react-hook-form` + `@hookform/resolvers/zod` for instant client feedback, `useActionState` + manually-built `FormData` for the actual submission, `startTransition` to wrap the dispatch.
- List/detail admin pages: GET-based filter `<form method="get">` (no client JS needed for filtering, SSR pagination via `Link href={{query:...}}`).
- Row-level mutations (status change, delete, toggle): small `'use client'` component using `useTransition` + `router.refresh()`, not full navigation.
- Money: `Decimal` in Prisma/DB, converted to `number` at the query-layer boundary before ever reaching a Client Component (Prisma `Decimal` isn't serializable as a React prop).

## 17. Current Implementation Progress

Phase 7 Unit 3 (Admin Offer Management) is complete. See §4 for the full per-module status table.

## 18. Completed Phases (inferred from code artifacts actually present)

- Phase 1–2: project scaffolding, Settings model
- Phase 3: Supabase/Prisma wiring, RLS policies, auth trigger
- Phase 4: Authentication + RBAC guards
- Phase 5: Reservation backend + admin/account UI
- Phase 6: Contact backend + admin UI
- **Phase 7 Unit 1**: (implied — public menu DB wiring, `lib/menu/queries.ts`, already present before Unit 2's session)
- **Phase 7 Unit 2**: Admin Menu Management
- **Phase 7 Unit 3**: Admin Offer Management — **this unit**

## 19. Remaining Phases (not started by this unit, per the prompt's explicit stop instruction)

- Phase 7 Unit 4+ (whatever the project's roadmap defines next — not inspected, per instructions to stop after Unit 3)
- Public Offers DB wiring (`app/offers/page.tsx` still reads static seed data — see §15)
- Cart persistence / checkout
- Ordering backend
- Payment gateway integration
- Reviews admin moderation actions (if not already elsewhere)
- Newsletter admin/subscriber management
- Analytics/reporting
- Unified `/admin` dashboard landing page

## 20. Recommended Next Implementation Step

Whatever the project roadmap defines as **Phase 7 Unit 4** — not started or previewed in this session, per the explicit instruction to stop after Unit 3. If no such unit is defined elsewhere, the next highest-value gaps per §4/§19 are: **public Offers DB wiring** (rewrite `app/offers/page.tsx` to read live `Offer` rows instead of `lib/restaurant-data.ts`, the same kind of work Phase 7 Unit 1 did for menu), **Reviews admin moderation CRUD** (same shape as Units 2/3: model + public display exist, only the admin write path is missing), or **completing the `/admin` dashboard landing page** that the RBAC layer already assumes (`roleHomePath()` in `lib/auth/rbac.ts` routes admins to `/admin/dashboard`, which does not yet exist as a page).

## 21. Every File Created

Phase 7 Unit 2:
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
- `PHASE_7_UNIT_2_DELIVERABLE_REPORT.md`

Phase 7 Unit 3 (this unit):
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
- `CURRENT_PROJECT_STATE.md` (this file)

## 22. Every File Modified (this unit)

- `lib/auth/rbac.ts` — added `OFFER_MANAGE_ROLES` export (additive; `MENU_MANAGE_ROLES` and all other exports untouched)

No other file in the repository was touched. (`lib/menu/queries.ts`'s `getMenuCategoriesForAdmin()` addition was Unit 2, not this unit.)

## 23. Database Changes

None. No `schema.prisma` edits.

## 24. Migration Changes

None. No new Prisma migration or `supabase/sql/*.sql` file.

## 25. Storage Changes

None. This unit added no Storage bucket — `Offer.imageUrl` is a plain URL text field in the admin forms, not an upload (see §15). Unit 2's `menu-images` bucket usage is unaffected.

## 26. Environment Variables

None new. Uses existing `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (both already in `.env.example`).

## 27. Testing Checklist

See the detailed numbered checklists in `PHASE_7_UNIT_2_DELIVERABLE_REPORT.md` and `PHASE_7_UNIT_3_DELIVERABLE_REPORT.md`, each §"Testing checklist". Cannot be executed in this sandbox (no network access to `pnpm install`); must be run in a real environment before merge.

## 28. Recommended Commit Message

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
