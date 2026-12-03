import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./config";

const secretKey = process.env.SUPABASE_SECRET_KEY ?? "";

/** True when the server can write forms and payments (Supabase secret key set). */
export const isAdminConfigured = /^https:\/\//.test(supabaseUrl) && secretKey.length > 20;

let admin: SupabaseClient | null = null;

/**
 * Server-only Supabase client with the secret key. It bypasses row level
 * security, so use it only in server actions and route handlers, and never
 * pass anything it returns to the browser without choosing the fields.
 */
export function getAdminClient(): SupabaseClient | null {
  if (!isAdminConfigured) return null;
  admin ??= createClient(supabaseUrl, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}
