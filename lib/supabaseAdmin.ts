import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Service-role client for server routes only. Returns null when Supabase isn't configured. */
export function adminClient() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}
