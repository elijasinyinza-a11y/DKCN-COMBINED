import type { Metadata } from "next";
import Link from "next/link";
import { AccountsComingSoon, AuthCard } from "@/components/account/AuthCard";
import { ForgotPasswordForm } from "@/components/account/PasswordForms";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false } };

export default function ForgotPasswordPage() {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  return (
    <AuthCard
      title="Reset your password"
      intro="Enter your email and we'll send you a link to choose a new password."
      footer={<Link href="/account/sign-in">Back to sign in</Link>}
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
