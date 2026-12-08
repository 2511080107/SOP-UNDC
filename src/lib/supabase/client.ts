import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';
import { env } from '../env';

const url = env.supabaseUrl || 'https://placeholder.supabase.co';
const key = env.supabaseAnonKey || 'public-anon-key-placeholder';

export const supabase = createClient<Database>(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
