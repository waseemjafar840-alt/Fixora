import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://emnbpuafabyunmugluba.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_hlvD31SjoXQnjOPkZL7d-w_m990vMOy";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
