export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** False until the Supabase environment variables are set; account features then show "coming soon". */
export const isSupabaseConfigured = /^https:\/\//.test(supabaseUrl) && supabaseKey.length > 20;

/** Only allow redirects to paths on this site (blocks "//evil.com" and full URLs). */
export function safeNext(next: string | null | undefined, fallback = "/account"): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}
