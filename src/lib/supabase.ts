import { createClient } from '@supabase/supabase-js';

let _client: ReturnType<typeof createClient> | null = null;

export function getSupabase() {
  if (_client !== null) return _client;
  const url = import.meta.env.VITE_SUPABASE_URL ?? '';
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';
  if (!url || !key) return null;
  try {
    _client = createClient(url, key);
    return _client;
  } catch {
    return null;
  }
}
