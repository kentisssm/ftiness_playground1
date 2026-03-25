import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

export const supabaseUrl = "https://vjhmlqatrhfphhkebqom.supabase.co";
export const supabaseKey = "sb_publishable_b5YSxNU6OMwMNd3WTiFtjA_jdZI_RdE";
export const storageBucket = "site-images";

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
