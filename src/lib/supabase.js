import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://vfrkolemplnsahdsfvqc.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_OziRgFGP66RVry3HSsdikA_uwebF2H6";

export const STORAGE_BUCKET = "site-images";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
