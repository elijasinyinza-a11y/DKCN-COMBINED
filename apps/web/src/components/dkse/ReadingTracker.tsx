"use client";

import { useEffect } from "react";
import { chapterLabel, type ChapterKind } from "@dkcn/content";
import { getBrowserClient } from "@/lib/supabase/client";
import { useUser } from "@/components/account/useUser";

type Props = {
  /** A DKSE volume, or another book with `slug` = bookProgressKey(book slug) and no number. */
  volume: { slug: string; number: number | null; title: string };
  chapter: { slug: string; number: number; kind?: ChapterKind; title: string };
};

/** Records the chapter a signed-in reader opens, for "Continue reading". Renders nothing. */
export function ReadingTracker({ volume, chapter }: Props) {
  const user = useUser();
  useEffect(() => {
    const supabase = getBrowserClient();
    // Skip placeholder content shown before the CMS is connected.
    if (!supabase || !user || volume.title.startsWith("[")) return;
    const now = new Date().toISOString();
    const isNumbered = !chapter.kind || chapter.kind === "chapter";
    void supabase.from("reading_progress").upsert({
      user_id: user.id,
      volume_slug: volume.slug,
      volume_number: volume.number,
      volume_title: volume.title,
      chapter_slug: chapter.slug,
      // Introductions and conclusions have no chapter number: save their name with the title.
      chapter_number: isNumbered ? chapter.number : null,
      chapter_title: isNumbered || chapter.kind === "front" ? chapter.title : `${chapterLabel(chapter)}: ${chapter.title}`,
      updated_at: now,
    });
    void supabase
      .from("chapters_read")
      .upsert({ user_id: user.id, volume_slug: volume.slug, chapter_slug: chapter.slug }, { onConflict: "user_id,volume_slug,chapter_slug", ignoreDuplicates: true });
  }, [user, volume.slug, volume.number, volume.title, chapter.slug, chapter.number, chapter.kind, chapter.title]);
  return null;
}
