import { refreshSession } from "@repo/db/proxy";
import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  return refreshSession(request, NextResponse.next({ request }));
}

export const config = { matcher: ["/((?!_next|.*\\..*).*)"] };
