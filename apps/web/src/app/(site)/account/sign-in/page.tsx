import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountsComingSoon, AuthCard } from "@/components/account/AuthCard";
import { FormMessage } from "@/components/account/Field";
import { SignInForm } from "@/components/account/SignInForm";
import { isSupabaseConfigured, safeNext } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

const errors: Record<string, string> = {
  link: "That link has expired or was already used. Please sign in, or request a new link.",
};

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await getCurrentUser()) redirect(next);
  return (
    <AuthCard
      title="Sign in"
      intro="Save keys, pick up where you left off, and manage your partnership."
      footer={
        <>
          New here?{" "}
          <Link href={`/account/sign-up${next !== "/account" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold">
            Create a free account
          </Link>
        </>
      }
    >
      {sp.error && (
        <div className="mb-4">
          <FormMessage error={errors[sp.error] ?? "Something went wrong. Please try again."} />
        </div>
      )}
      <SignInForm next={next} />
    </AuthCard>
  );
}
