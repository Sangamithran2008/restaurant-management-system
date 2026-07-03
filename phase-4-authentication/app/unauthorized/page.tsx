import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Access Denied' }

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-black px-4 text-center">
      <h1 className="font-serif text-3xl text-white">Access Denied</h1>
      <p className="max-w-md text-neutral-400">
        You&apos;re signed in, but your account doesn&apos;t have permission to view this page.
      </p>
      <Link href="/" className="mt-2 rounded-md bg-amber-500 px-5 py-2.5 font-medium text-black hover:bg-amber-400">
        Return Home
      </Link>
    </div>
  )
}
