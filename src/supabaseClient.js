import { createClient } from '@supabase/supabase-js'

// Shared Supabase client configured via Vite environment variables (.env.local)
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

