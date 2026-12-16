import { supabase } from './client'

/** Sign in to Supabase with the same credentials used for Firebase. */
export async function signInSupabase(email, password) {
  if (!supabase) return null
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error) {
    const raw = error.message || ''
    const msg = /not confirmed/i.test(raw)
      ? 'Supabase email not confirmed. Disable email confirmation in Supabase Auth settings or confirm the admin email.'
      : /invalid login credentials/i.test(raw)
        ? 'Supabase sign-in failed for this account: no matching Supabase user/password exists for this email. ' +
          'Create a Supabase Auth user with the same email (Supabase Dashboard → Authentication → Users) — ' +
          'Firebase login is unaffected, but image uploads will fail until then.'
        : 'Supabase sign-in failed: ' + raw
    throw new Error(msg)
  }
  return data.session
}

export async function signOutSupabase() {
  if (!supabase) return
  await supabase.auth.signOut().catch(() => {})
}

export function getSupabaseSession() {
  if (!supabase) return null
  return supabase.auth.getSession()
}
