import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getOptionalUser } from '@/lib/auth/guards'
import { roleHomePath } from '@/lib/auth/rbac'

// Already-signed-in users shouldn't see login/signup again — bounce them
// to their role's home instead. This check lives here (once) rather than
// duplicated in every page under this group.
export default async function AuthLayout({ children }: { children: ReactNode }) {
  const profile = await getOptionalUser()
  if (profile) {
    redirect(roleHomePath(profile.role))
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-black px-4 py-12">
      {children}
    </div>
  )
}
