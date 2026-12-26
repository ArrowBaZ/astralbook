import { createClient } from "npm:@supabase/supabase-js@2";

// Service role bypasses RLS. Used only inside Edge Functions, never in the browser.
export const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  { auth: { persistSession: false } },
);
