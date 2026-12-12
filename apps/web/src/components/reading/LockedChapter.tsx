"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { chapterLabel, type ChapterKind, type FreeBook } from "@dkcn/content";
import { RichText } from "@/components/cms/RichText";
import { EmptyState } from "@/components/cms/EmptyState";
import { loadLockedChapter, type ChapterLoad, type ChapterSource } from "@/lib/reading/actions";
import { SubscribePanel, type EbookOffer } from "./SubscribePanel";

/**
 * A subscribers-only chapter. The page itself is public and cached without the
 * chapter's text; the text is fetched here, after the server checks the
 * reader is signed in with a library subscription running now.
 */
export function LockedChapter({
  source,
  chapter,
  priceFrom,
  bookSlug,
  ebook,
  freeBook,
  freeParts = [],
  continueFrom = 0,
}: {
  source: ChapterSource;
  chapter: string;
  priceFrom?: string | null;
  bookSlug?: string | null;
  ebook?: EbookOffer | null;
  freeBook?: FreeBook | null;
  /** The free preview parts of this book (introduction and chapter 1), with their addresses. */
  freeParts?: { number: number; kind?: ChapterKind; title: string; href: string }[];
  /** The page already shows this many opening blocks (the free preview stops inside this chapter). */
  continueFrom?: number;
}) {
  const pathname = usePathname();
  const [load, setLoad] = useState<ChapterLoad | "loading" | "error">("loading");

  useEffect(() => {
    let live = true;
    loadLockedChapter({ type: source.type, slug: source.slug }, chapter)
      .then((r) => live && setLoad(r))
      .catch(() => live && setLoad("error"));
    return () => {
      live = false;
    };
  }, [source.type, source.slug, chapter]);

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
  if (load.state === "ok") return <RichText value={continueFrom ? load.body.slice(continueFrom) : load.body} />;
  if (load.state === "missing") return <EmptyState>This chapter&apos;s text hasn&apos;t been added yet.</EmptyState>;

  // "The introduction, <title>, and chapter 1, <title>, are free to read."
  const firstFree = freeParts.length ? (
    <p>
      {freeParts.map((p, i) => (
        <span key={p.href}>
          {i === 0 ? "" : i === freeParts.length - 1 ? ", and " : ", "}
          {i === 0 ? chapterLabel(p) : chapterLabel(p).toLowerCase()},{" "}
          <a href={p.href} className="font-semibold text-gold-pale underline underline-offset-2">
            {p.title}
          </a>
        </span>
      ))}
      , {freeParts.length === 1 ? "is" : "are"} free to read.
    </p>
  ) : null;

  return (
    <SubscribePanel
      title={continueFrom ? "The free preview ends here" : load.state === "signin" ? "This chapter is for library subscribers" : "Subscribe to keep reading"}
      priceFrom={priceFrom}
      signInHref={load.state === "signin" ? `/account/sign-in?next=${encodeURIComponent(pathname)}` : undefined}
      bookSlug={bookSlug}
      ebook={ebook}
      freeBook={freeBook}
    >
      {load.state === "subscribe" && (
        <p>
          Your account doesn&apos;t have a library subscription running at the moment{ebook ? ", and hasn't bought this ebook" : ""}.
        </p>
      )}
      {firstFree}
    </SubscribePanel>
  );
}
