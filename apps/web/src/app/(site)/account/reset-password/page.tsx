import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountsComingSoon, AuthCard } from "@/components/account/AuthCard";
import { ResetPasswordForm } from "@/components/account/PasswordForms";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default async function ResetPasswordPage() {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  // The reset email signs the user in via /auth/confirm before landing here.
  if (!(await getCurrentUser())) redirect("/account/forgot-password");
  return (
    <AuthCard title="Choose a new password">
      <ResetPasswordForm />
    </AuthCard>
  );
}
