'use client'

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'

// ============================================================================
// Auth Context
// ----------------------------------------------------------------------------
// Client-side reactive session state — mirrors the pattern of the existing
// Cart Context. This is a UI convenience ONLY (e.g. "show Login vs Account
// in the header without a full page reload after signing in on another
// tab"). It is never used for authorization decisions; every protected
// route/action re-verifies via lib/auth/guards.ts on the server regardless
// of what this context says.
//
// `initialUser` should be passed from a Server Component (via
// getOptionalUser()) so the header renders correctly on first paint without
// a client-side flash of the logged-out state.
// ============================================================================

type AuthContextValue = {
  user: User | null
  isLoading: boolean
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({
  children,
  initialUser = null,
}: {
  children: ReactNode
  initialUser?: User | null
}) {
  const [user, setUser] = useState<User | null>(initialUser)
  const [isLoading, setIsLoading] = useState(initialUser === null)

  const refresh = useCallback(async () => {
    const supabase = createClient()
    const {
      data: { user: freshUser },
    } = await supabase.auth.getUser()
    setUser(freshUser)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    const supabase = createClient()

    // Keeps this context in sync with sign-in/sign-out events fired from
    // anywhere in the app (this tab or another), including the automatic
    // token refresh proxy.ts triggers server-side.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setIsLoading(false)
    })

    if (initialUser === null) {
      refresh()
    }

    return () => subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
