/**
 * Supabase client — used only for Storage (Happy Clients + Gallery images).
 * Firebase remains the source of truth for Auth and Firestore.
 *
 * Credentials come from Vite env vars (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).
 * The anon/publishable key is safe to ship to the browser; the service-role
 * key must NEVER be used here.
 */
import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && anonKey ? createClient(url, anonKey, {
  auth: { persistSession: true, autoRefreshToken: true },
}) : null

export const isSupabaseConfigured = () => Boolean(supabase)
