import { getAuthenticatedProfile } from '@/lib/auth/guards'
import { signOutAction } from '@/actions/auth.actions'

// Minimal placeholder landing page — replace with the real account
// dashboard UI once it exists. Demonstrates reading the guarded profile
// and wiring the logout Server Action.
export default async function AccountPage() {
  const profile = await getAuthenticatedProfile() // already verified non-null by the layout above

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-white">
      <h1 className="font-serif text-2xl">Welcome, {profile?.name ?? profile?.email}</h1>
      <p className="mt-2 text-neutral-400">Role: {profile?.role}</p>

      <form action={signOutAction} className="mt-8">
        <button
          type="submit"
          className="rounded-md border border-neutral-700 px-4 py-2 text-sm hover:border-amber-500 hover:text-amber-500"
        >
          Sign Out
        </button>
      </form>
    </div>
  )
}
