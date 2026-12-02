"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { useUser } from "@/components/account/useUser";

/** Save or unsave a daily key to the reader's account. */
export function SaveKeyButton({ date, title }: { date: string; title: string }) {
  const user = useUser();
  const [saved, setSaved] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const cls =
    "inline-flex min-h-11 items-center gap-2 rounded-lg border border-ink-line px-4 text-sm font-semibold text-cream transition hover:bg-white/5 hover:text-white disabled:opacity-60";

  useEffect(() => {
    const supabase = getBrowserClient();
    if (!supabase || !user) return;
    supabase
      .from("saved_keys")
      .select("key_date")
      .eq("key_date", date)
      .maybeSingle()
      .then(({ data }) => setSaved(Boolean(data)));
  }, [user, date]);

  if (!isSupabaseConfigured || user === undefined) return null;
  if (!user)
    return (
      <Link href={`/account/sign-in?next=${encodeURIComponent(`/read/keys/${date}`)}`} className={cls}>
        Sign in to save
      </Link>
    );

  async function toggle() {
    const supabase = getBrowserClient();
    if (!supabase || !user) return;
    setBusy(true);
    const { error } = saved
      ? await supabase.from("saved_keys").delete().eq("key_date", date)
      : await supabase.from("saved_keys").upsert({ user_id: user.id, key_date: date, title });
    if (!error) setSaved(!saved);
    setBusy(false);
  }

  return (
    <button type="button" onClick={toggle} disabled={busy || saved === null} aria-pressed={Boolean(saved)} className={cls}>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2">
        <path d="M6 3h12v18l-6-4-6 4z" />
      </svg>
      {saved ? "Saved" : "Save"}
    </button>
  );
}
