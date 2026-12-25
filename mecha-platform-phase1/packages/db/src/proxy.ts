import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import { publicEnv } from "./env";

/** Refreshes the auth session. This is NOT an authorisation check. */
export async function refreshSession(request: NextRequest, response: NextResponse) {
  // Lets the apps run before a Supabase project is connected.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return response;

  const { url, key } = publicEnv();
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        list.forEach(({ name, value, options }) => {
          request.cookies.set(name, value);
          response.cookies.set(name, value, options);
        });
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });
  await supabase.auth.getClaims();
  return response;
}
