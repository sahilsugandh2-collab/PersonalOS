import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase = url && publishableKey
  ? createClient(url, publishableKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  if (!supabase) throw new Error('Add the Supabase project URL and publishable key to .env to connect your account.')
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.access_token) throw new Error('Sign in to sync your PersonalOS data.')
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}`, ...options.headers },
  })
  const body = await response.json().catch(() => ({})) as { error?: string } & T
  if (!response.ok) throw new Error(body.error || 'PersonalOS could not complete that request.')
  return body
}

export type ProfileRow = {
  user_id: string
  display_name: string | null
  height_cm: number | null
  weight_kg: number | null
  skin_type: string | null
  hair_type: string | null
  style_preferences: string[]
  updated_at: string
  onboarding_completed_at: string | null
  last_seen_release_id: string | null
}

export function profileFromRow(row: ProfileRow | null) {
  if (!row) return null
  return {
    name: row.display_name || '',
    height: row.height_cm ? String(row.height_cm) : '',
    weight: row.weight_kg ? String(row.weight_kg) : '',
    skinType: row.skin_type || '',
    hairType: row.hair_type || '',
    stylePreferences: row.style_preferences || [],
    lastReviewedMonth: row.updated_at?.slice(0, 7) || '',
  }
}

export function profileToRow(profile: { name: string; height: string; weight: string; skinType: string; hairType: string; stylePreferences: string[] }) {
  const nullableNumber = (value: string) => value.trim() ? Number(value) : null
  const key = (value: string) => value ? value.toLowerCase().replaceAll(' ', '_') : null
  return {
    display_name: profile.name.trim() || null,
    height_cm: nullableNumber(profile.height),
    weight_kg: nullableNumber(profile.weight),
    skin_type: key(profile.skinType),
    hair_type: key(profile.hairType),
    style_preferences: profile.stylePreferences,
  }
}
