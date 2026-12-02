"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, safeNext } from "@/lib/supabase/config";

export type FormState = { error?: string; message?: string; email?: string; fullName?: string };

const notReady: FormState = { error: "Accounts are not available yet." };

async function siteOrigin(): Promise<string> {
  const h = await headers();
  return h.get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

/** Turn Supabase auth errors into plain messages. */
function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email and password don't match. Try again, or reset your password.";
  if (m.includes("email not confirmed")) return "Please confirm your email first — check your inbox for the link we sent.";
  if (m.includes("already registered")) return "An account with this email already exists. Sign in instead.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many attempts. Please wait a few minutes and try again.";
  if (m.includes("password")) return message;
  return "Something went wrong. Please try again.";
}

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return notReady;
  const email = str(fd, "email");
  const password = String(fd.get("password") ?? "");
  if (!isEmail(email) || !password) return { error: "Enter your email and password.", email };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: friendly(error.message), email };
  redirect(safeNext(str(fd, "next")));
}

export async function sendSignInLink(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return notReady;
  const email = str(fd, "email");
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  const next = safeNext(str(fd, "next"));
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo: `${await siteOrigin()}/auth/confirm?next=${encodeURIComponent(next)}` },
  });
  // Same message whether or not the account exists, so emails can't be probed.
  if (error?.message.toLowerCase().includes("rate")) return { error: friendly(error.message) };
  return { message: "If an account exists for that email, a sign-in link is on its way. Check your inbox." };
}

export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return notReady;
  const fullName = str(fd, "full_name").slice(0, 120);
  const email = str(fd, "email");
  const password = String(fd.get("password") ?? "");
  const keep = { email, fullName };
  if (!fullName) return { error: "Please enter your name.", ...keep };
  if (!isEmail(email)) return { error: "Enter a valid email address.", ...keep };
  if (password.length < 8) return { error: "Use a password of at least 8 characters.", ...keep };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${await siteOrigin()}/auth/confirm?next=/account`,
    },
  });
  if (error) return { error: friendly(error.message), ...keep };
  if (data.session) redirect("/account"); // email confirmation turned off
  return { message: "Almost there — we've sent a confirmation link to your email. Open it to finish creating your account." };
}

export async function requestPasswordReset(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return notReady;
  const email = str(fd, "email");
  if (!isEmail(email)) return { error: "Enter a valid email address." };
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/confirm?next=/account/reset-password`,
  });
  if (error?.message.toLowerCase().includes("rate")) return { error: friendly(error.message) };
  return { message: "If an account exists for that email, a reset link is on its way." };
}

export async function updatePassword(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return notReady;
  const password = String(fd.get("password") ?? "");
  const confirm = String(fd.get("confirm") ?? "");
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  if (password !== confirm) return { error: "The two passwords don't match." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message.toLowerCase().includes("session") ? "Your reset link has expired. Request a new one." : friendly(error.message) };
  redirect("/account?updated=password");
}

export async function updateProfile(_: FormState, fd: FormData): Promise<FormState> {
  if (!isSupabaseConfigured) return notReady;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) return { error: "Please sign in again." };
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: str(fd, "full_name").slice(0, 120) || null,
      phone: str(fd, "phone").slice(0, 30) || null,
      country: str(fd, "country").slice(0, 60) || null,
    })
    .eq("id", userId);
  if (error) return { error: "Couldn't save your details. Please try again." };
  revalidatePath("/account");
  return { message: "Your details are saved." };
}
