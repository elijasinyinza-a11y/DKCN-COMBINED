"use client";

import { useEffect } from "react";
import { getBrowserClient } from "@/lib/supabase/client";
import { useUser } from "@/components/account/useUser";

type Props = {
  volume: { slug: string; number: number; title: string };
  chapter: { slug: string; number: number; title: string };
};

/** Records the chapter a signed-in reader opens, for "Continue reading". Renders nothing. */
export function ReadingTracker({ volume, chapter }: Props) {
  const user = useUser();
  useEffect(() => {
    const supabase = getBrowserClient();
    // Skip placeholder content shown before the CMS is connected.
    if (!supabase || !user || volume.title.startsWith("[")) return;
    const now = new Date().toISOString();
    void supabase.from("reading_progress").upsert({
      user_id: user.id,
      volume_slug: volume.slug,
      volume_number: volume.number,
      volume_title: volume.title,
      chapter_slug: chapter.slug,
      chapter_number: chapter.number,
      chapter_title: chapter.title,
      updated_at: now,
    });
    void supabase
      .from("chapters_read")
      .upsert({ user_id: user.id, volume_slug: volume.slug, chapter_slug: chapter.slug }, { onConflict: "user_id,volume_slug,chapter_slug", ignoreDuplicates: true });
  }, [user, volume.slug, volume.number, volume.title, chapter.slug, chapter.number, chapter.title]);
  return null;
}
