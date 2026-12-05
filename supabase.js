
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://dmtozrfrjyqzjuyslzzl.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Y8KYrQhYuPF4mSRZZbB8eg_JjYaAWOP";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

window.supabase = supabase;

console.log("OG WORLD Supabase Connected!");
