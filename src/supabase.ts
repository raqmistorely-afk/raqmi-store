import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ozquawepbkiunbqloxfe.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_GcJIiPtwMfOkBhz5VWXn9w_u5Q6Uo3k';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});

export const ADMIN_EMAIL = 'raqmistore.ly@gmail.com';
export const PRO_WHATSAPP = '218910000000';
