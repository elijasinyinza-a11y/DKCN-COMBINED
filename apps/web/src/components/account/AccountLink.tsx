"use client";

import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useUser } from "./useUser";

/** "Sign in" or "My account" in the top bar. Hidden until accounts are switched on. */
export function AccountLink({ className }: { className?: string }) {
  const user = useUser();
  if (!isSupabaseConfigured) return null;
  const signedIn = Boolean(user);
  return (
    <Link href={signedIn ? "/account" : "/account/sign-in"} className={className}>
      {signedIn ? "My account" : "Sign in"}
    </Link>
  );
}
