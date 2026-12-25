import "server-only";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "./env";
import type { Database } from "./types";

/** Bypasses RLS. Server only, and only after the caller has been authorised. */
export function createAdminClient() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret) throw new Error("Missing environment variable: SUPABASE_SECRET_KEY");
  return createClient<Database>(publicEnv().url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
