import type { ReactNode } from 'react'
import { requireUser } from '@/lib/auth/guards'

// Any signed-in user (any role) may access /account/*. This is the pattern
// every future customer-facing protected route (order history, saved
// addresses, profile) should follow: put the page under this segment and
// it inherits this guard automatically — no per-page auth check needed.
export default async function AccountLayout({ children }: { children: ReactNode }) {
  await requireUser('/login?next=/account')
  return <div className="min-h-screen bg-black">{children}</div>
}
