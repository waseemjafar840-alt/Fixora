import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://emnbpuafabyunmugluba.supabase";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_hlvD31SjoXQnjOPkZL7d-w_m990vMOy v";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);