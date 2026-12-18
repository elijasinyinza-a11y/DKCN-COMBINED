import { redirect } from "next/navigation";
import { getTodaysKey, keyHref } from "@dkcn/content";

/** Menu shortcut: always opens today's key (Zambia time), or the library if there is none yet. */
export const revalidate = 60;

export default async function TodaysKeyShortcut() {
  const key = await getTodaysKey();
  redirect(key ? keyHref(key.date) : "/read");
}
