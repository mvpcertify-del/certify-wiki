import { createClient } from '@supabase/supabase-js';

// The same Supabase project as Certify.cx(TM): one account, one login. Only the public anon key is used here;
// the affiliate training is protected by row-level security in the database, not by hiding it in this bundle.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseReady = Boolean(url && key);
export const supabase = supabaseReady
  ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
