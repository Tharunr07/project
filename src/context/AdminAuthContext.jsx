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
        .then(async (profile) => {
          // Testers are Firebase-only. A Supabase session must never linger
          // for a read-only account, otherwise storage RLS could see it as an
          // authorised uploader. Sign it out and mark storage unavailable.
          if (profile?.role === 'tester') {
            await signOutSupabase().catch(() => {})
            setSupabaseReady(false)
            setSupabaseError(null)
          } else if (profile) {
            // Restored Firebase session (page reload) carries no password, so
            // a Supabase mirror session can only come from persisted storage.
            // If none was restored, say so clearly instead of a bare warning:
            // the admin must sign out/in (or get a matching Supabase user).
            if (!supabase) {
              setSupabaseReady(false)
              setSupabaseError(
                'Supabase is not configured (missing VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). Image uploads are unavailable.',
              )
            } else {
              const { data } = await supabase.auth.getSession().catch(() => ({ data: null }))
              if (!data?.session) {
                setSupabaseReady(false)
                setSupabaseError(
                  'No Supabase session was restored. Sign out and sign in again; if this persists, this Firebase account has no matching Supabase user (create one in Supabase Dashboard → Authentication → Users with the same email).',
                )
              }
            }
          }
          setUser(profile)
        })
        .finally(() => setAuthReady(true))
    })
    return () => {
      unsubscribe()
      if (typeof unsubSupa === 'function') unsubSupa()
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const profile = await firebaseSignIn(email, password)

    // The tester role is read-only and must not receive a Supabase storage
    // session at all. This is defence-in-depth: UI controls are hidden and
    // Firestore rules deny writes, while storage credentials are never issued.
    if (profile.role === 'tester') {
      await signOutSupabase().catch(() => {})
      setSupabaseReady(false)
      setSupabaseError(null)
      setUser(profile)
      return profile
    }

    // Mirror the session into Supabase so Storage RLS policies can authorize
    // uploads/deletes. Surface failure so the admin knows uploads won't work.
    setSupabaseError(null)
    try {
      // Supabase is for Storage only — never blocks Firebase admin login.
      const session = await signInSupabase(email, password)
      const ready = Boolean(session)
      setSupabaseReady(ready)
      if (!ready) {
        const msg = 'Supabase session not established; image uploads may fail. Confirm a matching Supabase user exists.'
        setSupabaseError(msg)
        console.warn('[AdminAuth]', msg)
      }
    } catch (err) {
      // Supabase session failure must NOT prevent Firebase authorisation.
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
      isStaff: user?.role === 'staff',
      isTester: user?.role === 'tester',
      readOnly: user?.role === 'tester',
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
