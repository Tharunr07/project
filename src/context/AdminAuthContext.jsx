import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authorizeSession, observeAuth, signIn as firebaseSignIn, signOutUser } from '../firebase/auth'
import { signInSupabase, signOutSupabase } from '../supabase/auth'
import { supabase } from '../supabase/client'

/**
 * Admin/staff auth — PHASE 2C.
 *
 * Firebase Authentication replaced the Phase 1 sessionStorage dummy. The
 * public API is preserved (`useAdminAuth()` → user / isAuthenticated /
 * login / logout) so no consumer needed rewriting; additions are `authReady`
 * and the real `role` on the user object.
 *
 * Session restore: Firebase persists the session (localStorage by default),
 * and `authReady` flips true after the first onAuthStateChanged callback —
 * RequireAuth waits for it, so refreshing a signed-in admin page never
 * flickers over to /admin/login.
 *
 * `login(email, password)` signs in AND authorises via users/{uid} (see
 * firebase/auth.js). Unauthorised accounts are rejected with a friendly
 * error before any admin route unlocks.
 */
const AdminAuthContext = createContext(null)

export function AdminAuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(false)
  const [supabaseReady, setSupabaseReady] = useState(false)
  const [supabaseError, setSupabaseError] = useState(null)

  // Restore any existing session on mount; track sign-in/out afterwards.
  useEffect(() => {
    // Restore Supabase session from its own persisted storage.
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        setSupabaseReady(Boolean(data?.session))
      }).catch(() => setSupabaseReady(false))
      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        setSupabaseReady(Boolean(session))
      })
      // cleanup handled below
      var unsubSupa = () => sub?.subscription?.unsubscribe?.()
    }
    const unsubscribe = observeAuth((firebaseUser) => {
      if (!firebaseUser) {
        setUser(null)
        setAuthReady(true)
        return
      }

      // A raw Firebase session without an authorised profile is possible only
      // through console tampering or races — verify before trusting it.
      authorizeSession(firebaseUser)
        .then((profile) => setUser(profile))
        .finally(() => setAuthReady(true))
    })
    return () => {
      unsubscribe()
      if (typeof unsubSupa === 'function') unsubSupa()
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const profile = await firebaseSignIn(email, password)
    // Mirror the session into Supabase so Storage RLS policies can authorize
    // uploads/deletes. Surface failure so the admin knows uploads won't work.
    setSupabaseError(null)
    try {
      await signInSupabase(email, password)
      setSupabaseReady(true)
    } catch (err) {
      setSupabaseReady(false)
      const msg = err?.message ?? 'Supabase sign-in failed.'
      setSupabaseError(msg)
      console.warn('[AdminAuth] Supabase sign-in failed:', msg)
    }
    setUser(profile)
    return profile
  }, [])

  const logout = useCallback(async () => {
    await signOutUser()
    await signOutSupabase()
    setUser(null)
    setSupabaseReady(false)
    setSupabaseError(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      role: user?.role ?? null,
      authReady,
      supabaseReady,
      supabaseError,
      login,
      logout,
    }),
    [user, authReady, supabaseReady, supabaseError, login, logout],
  )

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) throw new Error('useAdminAuth must be used inside <AdminAuthProvider>')
  return context
}
