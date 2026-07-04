// ----------------------------------------------------------------------------
// Supabase Generated Types (placeholder)
// ----------------------------------------------------------------------------
// This file is normally auto-generated from your live database schema, not
// hand-written. Once your Supabase project exists and Phase 2's migration
// has been applied, generate the real version with the Supabase CLI:
//
//   npx supabase gen types typescript --project-id [project-ref] --schema public > lib/supabase/types.ts
//
// Until then, this placeholder keeps `createBrowserClient<Database>` /
// `createServerClient<Database>` type-checking without blocking the rest
// of this phase. Application code should still rely on Prisma's generated
// types (`@prisma/client`) for actual data shapes — this Database type only
// affects the small surface of raw `supabase.from(...)` calls (mainly
// Storage and Auth-adjacent queries), since all business data access in
// this project goes through Prisma.
// ----------------------------------------------------------------------------

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type Database = {
  public: {
    Tables: Record<string, never>
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
