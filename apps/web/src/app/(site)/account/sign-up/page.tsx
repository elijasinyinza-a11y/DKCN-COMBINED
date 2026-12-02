import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountsComingSoon, AuthCard } from "@/components/account/AuthCard";
import { SignUpForm } from "@/components/account/SignUpForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function SignUpPage() {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  if (await getCurrentUser()) redirect("/account");
  return (
    <AuthCard
      title="Create your account"
      intro="Free. Save keys, track your reading through each volume, and manage your partnership."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/account/sign-in" className="font-semibold">
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
      <p className="mt-5 text-xs leading-relaxed text-subtle">
        By creating an account you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </AuthCard>
  );
}
