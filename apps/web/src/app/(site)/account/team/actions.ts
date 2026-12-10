"use server";

import { revalidatePath } from "next/cache";
import { getAdminClient } from "@/lib/supabase/admin";
import { getTeamMember } from "@/lib/team";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Mark a contact message as handled, or open it again. Team members only. */
export async function setMessageHandled(fd: FormData): Promise<void> {
  const member = await getTeamMember();
  const db = getAdminClient();
  const id = String(fd.get("id") ?? "");
  if (!member || !db || !UUID.test(id)) return;
  const handled = fd.get("handled") === "true";
  const { error } = await db.from("contact_messages").update({ handled }).eq("id", id);
  if (error) console.error("[team] update failed", error.message);
  revalidatePath("/account/team");
}
