import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

// Only account and auth routes need the session; public pages stay fully cached.
export const config = {
  matcher: ["/account/:path*", "/auth/:path*"],
};
