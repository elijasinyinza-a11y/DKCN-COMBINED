import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { chapterLabel, type ChapterKind, type FreeBook, type RichText as RichTextValue } from "@dkcn/content";
import { RichText } from "@/components/cms/RichText";
import { EmptyState } from "@/components/cms/EmptyState";
import { ReadingTracker } from "@/components/dkse/ReadingTracker";
import type { ChapterSource } from "@/lib/reading/actions";
import { formatKwacha } from "@/lib/payments/designations";
import { LockedChapter } from "./LockedChapter";
import { SubscribePanel } from "./SubscribePanel";

type Link_ = { number: number; kind?: ChapterKind; title: string; slug: string; part?: string | null };

/**
 * One chapter in the online reader, for a DKSE volume or another book in the
 * library. Free chapters arrive with their text; locked ones load it in the
 * browser for subscribers (LockedChapter), so the cached page never holds it.
 */
export function ChapterReader({
  source,
  progress,
  back,
  restOf,
  chapter: c,
  chapterHref,
  bookSlug,
  ebookPrice,
  freeBook,
  freeInFull,
  priceFrom,
}: {
  source: ChapterSource;
  /** Saved for "Continue reading". */
  progress: { slug: string; number: number | null; title: string };
  back: { href: string; label: string };
  /** "Volume 2" or the book's title, for "Subscribe to read the rest of …". */
  restOf: string;
  chapter: Link_ & { scripture?: string; locked: boolean; partial?: boolean; body?: RichTextValue; freeParts: Link_[]; prev?: Link_ | null; next?: Link_ | null };
  chapterHref: (slug: string) => string;
  /** Bookstore listing, for the paperback. */
  bookSlug?: string | null;
  /** The book's ebook price (ZMW), when it is sold as an ebook. */
  ebookPrice?: number | null;
  freeBook?: FreeBook | null;
  /** This book is the one free to read in full. */
  freeInFull: boolean;
  priceFrom: string | null;
}) {
  const otherFreeBook = freeInFull ? null : freeBook;
  // Buying the ebook also opens the book here for good, so offer it beside the subscription.
  const ebook = bookSlug && (ebookPrice ?? 0) > 0 ? { href: `/bookstore/${bookSlug}#ebook`, price: formatKwacha(Number(ebookPrice)) } : null;
  // After the last free part (chapter 1), invite the reader to subscribe for the rest.
  const nextIsLocked = !!c.next && !freeInFull && !(c.freeParts ?? []).some((p) => p.slug === c.next?.slug);
  return (
    <article>
      <ReadingTracker volume={progress} chapter={{ slug: c.slug, number: c.number, kind: c.kind, title: c.title }} />
      <header className="border-b border-line bg-sand">
        <Container className="flex max-w-[760px] flex-col gap-4 py-12">
          <Link href={back.href} className="text-sm">
            ← {back.label}
          </Link>
          {c.kind !== "front" && <Eyebrow>{c.part ? `${c.part} · ${chapterLabel(c)}` : chapterLabel(c)}</Eyebrow>}
          <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">{c.title}</h1>
          {c.scripture && <p className="font-semibold text-gold-deep">{c.scripture}</p>}
        </Container>
      </header>
      <Container className="max-w-[760px] py-12">
        {c.locked ? (
          <>
          {c.partial && !!c.body?.length && <RichText value={c.body} />}
          <LockedChapter
            continueFrom={c.partial ? c.body?.length ?? 0 : 0}
            source={source}
            chapter={c.slug}
            priceFrom={priceFrom}
            bookSlug={bookSlug}
            ebook={ebook}
            freeBook={otherFreeBook}
            freeParts={(c.freeParts ?? []).filter((p) => p.kind !== "front").map((p) => ({ ...p, href: chapterHref(p.slug) }))}
          />
          </>
        ) : c.body?.length ? (
          <RichText value={c.body} />
        ) : (
          <EmptyState>This chapter&apos;s text hasn&apos;t been added yet.</EmptyState>
        )}
        {!c.locked && nextIsLocked && (
          <SubscribePanel title={(c.freeParts ?? []).filter((p) => p.kind !== "front").length > 1 ? "You've read the free chapters" : "You've read the free chapter"} priceFrom={priceFrom} bookSlug={bookSlug} ebook={ebook} freeBook={otherFreeBook}>
            <p>Subscribe to read the rest of {restOf}.</p>
          </SubscribePanel>
        )}
        <nav aria-label="Chapters" className="mt-12 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
          {c.prev ? (
            <Link href={chapterHref(c.prev.slug)} className="flex flex-col gap-1 rounded-xl border border-line bg-white p-5 text-text hover:border-gold-soft hover:text-text">
              <span className="text-xs text-subtle">← {c.prev.kind === "front" ? "Previous" : chapterLabel(c.prev)}</span>
              <span className="font-display text-xl font-bold">{c.prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {c.next ? (
            <Link href={chapterHref(c.next.slug)} className="flex flex-col items-end gap-1 rounded-xl border border-line bg-white p-5 text-right text-text hover:border-gold-soft hover:text-text">
              <span className="text-xs text-subtle">{c.next.kind === "front" ? "Next" : chapterLabel(c.next)} →</span>
              <span className="font-display text-xl font-bold">{c.next.title}</span>
            </Link>
          ) : (
            <Link href={back.href} className="flex items-center justify-end rounded-xl border border-dashed border-line p-5 text-[15px] font-semibold">
              Back to the {source.type === "volume" ? "volume" : "book"} →
            </Link>
          )}
        </nav>
      </Container>
    </article>
  );
}
