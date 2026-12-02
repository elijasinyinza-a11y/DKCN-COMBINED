import type { EmailOtpType } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, safeNext } from "@/lib/supabase/config";

/**
 * Landing point for links in Supabase emails (confirm sign-up, sign-in link,
 * password reset). Handles both the PKCE `code` and the `token_hash` formats.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const fail = new URL("/account/sign-in?error=link", request.url);
  if (!isSupabaseConfigured) return NextResponse.redirect(new URL("/", request.url));

  const supabase = await createClient();
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const { error } = code
    ? await supabase.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await supabase.auth.verifyOtp({ type, token_hash: tokenHash })
      : { error: new Error("missing token") };

  if (error) return NextResponse.redirect(fail);
  const dest = type === "recovery" ? "/account/reset-password" : next;
  return NextResponse.redirect(new URL(dest, request.url));
}
