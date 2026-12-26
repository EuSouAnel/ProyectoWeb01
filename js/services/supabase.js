/**
 * Supabase integration boundary.
 * The V8 prototype intentionally remains local-first. Add the Supabase client,
 * auth session and per-user repositories here in the cloud-sync milestone.
 * Never place a service_role key in browser code; only the anon/publishable key
 * belongs in VITE_SUPABASE_ANON_KEY, protected by Row Level Security policies.
 */
export const supabaseConfig = Object.freeze({
  url: import.meta.env.VITE_SUPABASE_URL || '',
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
});
export const isSupabaseConfigured = Boolean(supabaseConfig.url && supabaseConfig.anonKey);
