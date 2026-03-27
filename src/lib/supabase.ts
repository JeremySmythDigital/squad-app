import { createClient } from '@supabase/supabase-js';

// Fallback to process.env for Node.js testing environment where import.meta.env is undefined
const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : process.env;
const supabaseUrl = env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
