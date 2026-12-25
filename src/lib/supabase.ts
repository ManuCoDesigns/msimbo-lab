import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env?.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined

/**
 * When no Supabase project is configured, Msimbo Lab runs in "practice mode":
 * all content is bundled, progress is kept on this device, and visible tests are graded locally.
 */
export const connected = Boolean(url && key)

export const supabase: SupabaseClient | null = connected ? createClient(url!, key!, { auth: { persistSession: true } }) : null

/** Learners sign in with class code + admission number + PIN; this builds their internal login. */
export function learnerEmail(classCode: string, admissionNo: string) {
  const clean = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
  return `l${clean(admissionNo)}.${clean(classCode)}@learners.msimbo.app`
}
