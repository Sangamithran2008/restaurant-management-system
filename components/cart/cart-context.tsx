'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { MenuListItem } from '@/lib/menu/queries'
import { createClient } from '@/lib/supabase/client'
import { getCartAction, mergeGuestCartAction, syncCartAction } from '@/actions/cart.actions'
import type { CartLineInput } from '@/lib/validations/cart.schema'

// ============================================================================
// Cart Context — Phase 8 Unit 1 (Cart Persistence)
// ----------------------------------------------------------------------------
// Same public shape/API as before this unit (CartLine, useCart(), every
// existing method signature) — cart-drawer.tsx, add-to-cart-button.tsx, and
// dish-card.tsx needed zero changes, per this unit's "keep existing cart UI,
// only add persistence" constraint. What changed is entirely internal:
//
// - Guest visitors: every change is written to localStorage so the cart
//   survives a refresh or browser restart (Guest Cart requirement).
// - Signed-in visitors: every change is also debounce-synced to their
//   database Cart via actions/cart.actions.ts (Authenticated Cart
//   requirement), so it's recoverable on another device/session.
// - On sign-in, whatever is currently in the cart (built up as a guest) is
//   merged into that account's DB cart exactly once (Cart Merging
//   requirement) via mergeGuestCartAction.
// - On sign-out, the cart is left exactly as-is — the DB cart stays safely
//   persisted server-side for next login, and local storage keeps the
//   current lines as a guest cart going forward. Never clear unexpectedly,
//   per this unit's Recovery requirements.
// ============================================================================

export type CartLine = {
  id: string
  name: string
  price: number
  image: string
  quantity: number
}

type CartContextValue = {
  lines: CartLine[]
  isOpen: boolean
  count: number
  subtotal: number
  isSyncing: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (item: MenuListItem) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

// Versioned so a future incompatible shape change can be detected and
// discarded instead of crashing on old stored data.
const STORAGE_KEY = 'maison-dore-cart-v1'
const SYNC_DEBOUNCE_MS = 700

// ---- localStorage helpers --------------------------------------------------
// Wrapped defensively per this unit's Error Handling requirements: a full
// storage failure (private browsing quota, disabled storage, corrupted JSON
// from a previous app version) must never crash the cart or the page — it
// just falls back to an empty/in-memory-only cart for that tab.

function readStoredLines(): CartLine[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (l): l is CartLine =>
        !!l &&
        typeof l === 'object' &&
        typeof (l as CartLine).id === 'string' &&
        typeof (l as CartLine).name === 'string' &&
        typeof (l as CartLine).price === 'number' &&
        typeof (l as CartLine).quantity === 'number' &&
        (l as CartLine).quantity > 0,
    )
  } catch {
    return []
  }
}

function writeStoredLines(lines: CartLine[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  } catch {
    // Storage full or disabled — the cart still works for the current tab
    // via in-memory state, it just won't survive a refresh. Not fatal.
  }
}

function toLineInputs(lines: CartLine[]): CartLineInput[] {
  return lines.map((l) => ({ menuItemId: l.id, quantity: l.quantity }))
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isSyncing, setIsSyncing] = useState(false)

  // Refs (not state) for bookkeeping that should never itself trigger a
  // render: current signed-in user id, which account we've already merged
  // for this session, whether the very next `lines` change came FROM the
  // server (and so shouldn't be echoed straight back to it), and the
  // pending debounce timer.
  const userIdRef = useRef<string | null>(null)
  const mergedForUserRef = useRef<string | null>(null)
  const hasHydratedRef = useRef(false)
  const suppressNextSyncRef = useRef(false)
  const linesRef = useRef<CartLine[]>([])
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    linesRef.current = lines
  }, [lines])

  // ---- Initial hydration + auth wiring ------------------------------------
  // Local storage is read synchronously on mount so the drawer shows the
  // guest's cart instantly, with no flash of empty state. The auth check
  // that follows is what decides whether those lines get merged into a
  // database cart.
  useEffect(() => {
    const stored = readStoredLines()
    setLines(stored)
    hasHydratedRef.current = true

    const supabase = createClient()

    async function maybeMergeForUser(uid: string, guestLines: CartLine[]) {
      if (mergedForUserRef.current === uid) return
      mergedForUserRef.current = uid
      suppressNextSyncRef.current = true
      try {
        const result = guestLines.length
          ? await mergeGuestCartAction(toLineInputs(guestLines))
          : await getCartAction()
        if (result.success) {
          const merged: CartLine[] = result.data.map((l) => ({
            id: l.id,
            name: l.name,
            price: l.price,
            image: l.image,
            quantity: l.quantity,
          }))
          setLines(merged)
          writeStoredLines(merged)
        } else {
          // Not actually signed in after all (e.g. session expired between
          // the auth event and this call) — nothing to merge, keep the
          // guest cart exactly as it was.
          suppressNextSyncRef.current = false
        }
      } catch {
        // Network/DB failure during merge — keep the current (unmerged)
        // local cart rather than losing it. A later sign-in event in this
        // tab (or a fresh page load with a still-valid session) retries.
        suppressNextSyncRef.current = false
      }
    }

    supabase.auth.getUser().then(({ data }) => {
      const uid = data.user?.id ?? null
      userIdRef.current = uid
      if (uid) maybeMergeForUser(uid, stored)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null
      userIdRef.current = uid
      if (uid) {
        maybeMergeForUser(uid, linesRef.current)
      } else {
        // Signed out: allow a future sign-in (same or different account,
        // in this same tab) to merge again.
        mergedForUserRef.current = null
      }
    })

    return () => subscription.unsubscribe()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ---- Persist to local storage on every change ---------------------------
  // Runs for signed-in visitors too: it's the fast local fallback recovery
  // path if a DB sync is in flight, offline, or fails outright.
  useEffect(() => {
    if (!hasHydratedRef.current) return
    writeStoredLines(lines)
  }, [lines])

  // ---- Debounced sync to the database, signed-in visitors only -----------
  useEffect(() => {
    if (!hasHydratedRef.current) return
    if (!userIdRef.current) return // guest — nothing to sync server-side
    if (suppressNextSyncRef.current) {
      // This change came from the server itself (getCartAction /
      // mergeGuestCartAction) — writing it straight back would be a
      // pointless duplicate round trip.
      suppressNextSyncRef.current = false
      return
    }

    if (syncTimerRef.current) clearTimeout(syncTimerRef.current)
    syncTimerRef.current = setTimeout(async () => {
      setIsSyncing(true)
      try {
        await syncCartAction(toLineInputs(lines))
      } catch {
        // Network/DB failure: local storage already holds the latest state
        // (previous effect), so nothing is lost — the next change (or a
        // future getCartAction call, e.g. on another device) retries.
      } finally {
        setIsSyncing(false)
      }
    }, SYNC_DEBOUNCE_MS)

    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lines])

  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const addItem = useCallback((item: MenuListItem) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.id === item.id)
      if (existing) {
        return prev.map((l) =>
          l.id === item.id ? { ...l, quantity: l.quantity + 1 } : l,
        )
      }
      return [
        ...prev,
        {
          id: item.id,
          name: item.name,
          price: item.price,
          // imageUrl is nullable at the DB layer (an item can be created
          // before its photo is uploaded); CartLine.image stays a plain
          // string since cart-drawer.tsx already falls back to
          // '/placeholder.svg' whenever it's falsy.
          image: item.imageUrl ?? '',
          quantity: 1,
        },
      ]
    })
    setIsOpen(true)
  }, [])

  const removeItem = useCallback((id: string) => {
    setLines((prev) => prev.filter((l) => l.id !== id))
  }, [])

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.id !== id)
        : prev.map((l) => (l.id === id ? { ...l, quantity } : l)),
    )
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const count = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity, 0),
    [lines],
  )
  const subtotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.quantity * l.price, 0),
    [lines],
  )

  const value = useMemo(
    () => ({
      lines,
      isOpen,
      count,
      subtotal,
      isSyncing,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clear,
    }),
    [
      lines,
      isOpen,
      count,
      subtotal,
      isSyncing,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clear,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
