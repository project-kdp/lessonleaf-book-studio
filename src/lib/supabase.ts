import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from './env';

/**
 * Supabase client (browser).
 *
 * Uses only the publishable/anon key. All data access is protected by
 * Row Level Security policies (see supabase/migrations/). The service-role
 * key must NEVER be used here — it bypasses RLS and belongs in
 * server-side code / Edge Functions only.
 *
 * When env vars are absent the app runs in local demo mode
 * (books stored in localStorage) so the UI remains fully usable.
 */
let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!env.supabaseConfigured) return null;
  client ??= createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}

export const supabase = getSupabase();
