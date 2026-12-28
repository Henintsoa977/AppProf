import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && key);

// Valeurs de remplacement : évitent un écran blanc quand la configuration manque.
export const supabase = createClient(url || 'http://localhost', key || 'non-configure');
