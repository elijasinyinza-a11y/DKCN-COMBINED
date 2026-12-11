"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { chapterLabel, type ChapterKind, type VolumeRef } from "@dkcn/content";
import { RichText } from "@/components/cms/RichText";
import { EmptyState } from "@/components/cms/EmptyState";
import { loadLockedChapter, type ChapterLoad } from "@/lib/reading/actions";
import { SubscribePanel } from "./SubscribePanel";

/**
 * A subscribers-only chapter. The page itself is public and cached without the
 * chapter's text; the text is fetched here, after the server checks the
 * reader is signed in with a library subscription running now.
 */
export function LockedChapter({
  volume,
  chapter,
  priceFrom,
  bookSlug,
  freeVolume,
  first,
}: {
  volume: string;
  chapter: string;
  priceFrom?: string | null;
  bookSlug?: string | null;
  freeVolume?: VolumeRef | null;
  first?: { number: number; kind?: ChapterKind; title: string; slug: string } | null;
}) {
  const pathname = usePathname();
  const [load, setLoad] = useState<ChapterLoad | "loading" | "error">("loading");

  useEffect(() => {
    let live = true;
    loadLockedChapter(volume, chapter)
      .then((r) => live && setLoad(r))
      .catch(() => live && setLoad("error"));
    return () => {
      live = false;
    };
  }, [volume, chapter]);

  if (load === "loading") {
    return (
      <p role="status" className="py-10 text-muted">
        Opening the chapter…
      </p>
    );
  }
  if (load === "error") {
    return <EmptyState>We couldn&apos;t open this chapter just now. Check your connection and refresh the page.</EmptyState>;
  }
  if (load.state === "ok") return <RichText value={load.body} />;
  if (load.state === "missing") return <EmptyState>This chapter&apos;s text hasn&apos;t been added yet.</EmptyState>;

  const firstFree = first ? (
    <p>
      {first.kind === "chapter" || !first.kind ? `Chapter ${first.number}` : `The ${chapterLabel(first).toLowerCase()}`}, <a href={`/read/volumes/${volume}/${first.slug}`} className="font-semibold text-gold-pale underline underline-offset-2">
        {first.title}
      </a>, is free to read.
    </p>
  ) : null;

  return (
    <SubscribePanel
      title={load.state === "signin" ? "This chapter is for library subscribers" : "Subscribe to keep reading"}
      priceFrom={priceFrom}
      signInHref={load.state === "signin" ? `/account/sign-in?next=${encodeURIComponent(pathname)}` : undefined}
      bookSlug={bookSlug}
      freeVolume={freeVolume}
    >
      {load.state === "subscribe" && <p>Your account doesn&apos;t have a library subscription running at the moment.</p>}
      {firstFree}
    </SubscribePanel>
  );
}
