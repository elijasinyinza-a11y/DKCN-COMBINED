import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  // Safety net: if Supabase sends an email link back to the home page
  // (e.g. a redirect URL missing from its allow list), finish sign-in properly.
  const { pathname, searchParams } = request.nextUrl;
  if (pathname === "/" && (searchParams.has("code") || searchParams.has("token_hash"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/confirm";
    if (!url.searchParams.has("next")) url.searchParams.set("next", "/account");
    return NextResponse.redirect(url);
  }
  return updateSession(request);
}

// Account and auth routes need the session; "/" is matched only for the safety net above.
export const config = {
  matcher: ["/", "/account/:path*", "/auth/:path*"],
};
