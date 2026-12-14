import { createClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  rawUrl &&
    rawUrl.startsWith('https://') &&
    !rawUrl.includes('your-supabase-url') &&
    rawKey &&
    !rawKey.includes('your-supabase-anon-key')
);

const fallbackUrl = 'https://placeholder-project.supabase.co';
const fallbackKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.dummy';

export const supabase = createClient(
  isSupabaseConfigured ? rawUrl! : fallbackUrl,
  isSupabaseConfigured ? rawKey! : fallbackKey
);
