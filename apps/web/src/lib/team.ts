import "server-only";
import { isSupabaseConfigured } from "./supabase/config";
import { createClient } from "./supabase/server";

/** Team emails from TEAM_EMAILS (commas, spaces or new lines between them), lower-cased. */
const teamEmails = new Set(
  (process.env.TEAM_EMAILS ?? "")
    .split(/[\s,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.includes("@")),
);

export const isTeamConfigured = teamEmails.size > 0;

/** Quick check for showing the Team inbox link. The team page itself uses getTeamMember(). */
export function isTeamEmail(email: string | null | undefined): boolean {
  return !!email && teamEmails.has(email.toLowerCase());
}

/**
 * The signed-in user if they may use the team inbox: their email is in
 * TEAM_EMAILS and has been confirmed. Asks Supabase Auth directly rather
 * than trusting the session cookie alone.
 */
export async function getTeamMember(): Promise<{ id: string; email: string } | null> {
  if (!isSupabaseConfigured || !isTeamConfigured) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user?.email || !user.email_confirmed_at || !isTeamEmail(user.email)) return null;
  return { id: user.id, email: user.email };
}
