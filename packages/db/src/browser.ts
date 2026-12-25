import { createBrowserClient } from "@supabase/ssr";
import { publicEnv } from "./env";
import type { Database } from "./types";

export function createClient() {
  const { url, key } = publicEnv();
  return createBrowserClient<Database>(url, key);
}
