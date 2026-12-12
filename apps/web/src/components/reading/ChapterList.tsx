import Link from "next/link";
import { chapterLabel, type ChapterKind } from "@dkcn/content";
import { EmptyState } from "@/components/cms/EmptyState";
import type { ChapterSource } from "@/lib/reading/actions";
import { LockMark, ReaderAccess } from "./ReaderAccess";

type Item = { _id: string; number: number; kind?: ChapterKind; title: string; slug: string; part?: string | null; scripture?: string; summary?: string };
type Props = { chapters: Item[]; href: (slug: string) => string; isFree: (chapter: Item) => boolean; /** Free only in part (the 15% preview cap stops inside it). */ isPart?: (chapter: Item) => boolean };

/**
 * The chapters of a volume or book. The free preview (introduction and
 * chapter 1) is marked Free and the rest carries a small lock, which is hidden
 * for readers who can open the whole book. Front matter has no mark, and a
 * book that is free in full has none at all. Books divided into named sections
 * (e.g. "Pillar I: Leadership") get a heading above each section's chapters.
 */
export function ChapterList({ source, chapters, href, isFree, isPart }: Props & { source: ChapterSource }) {
  if (!chapters.length) return <EmptyState>Chapters will appear here.</EmptyState>;
  const allFree = chapters.every((c) => isFree(c) && !isPart?.(c));
  const mark = (c: Item) => (allFree || c.kind === "front" ? "none" : isPart?.(c) ? "part" : isFree(c) ? "free" : "lock");
  const list = <ChapterGroups chapters={chapters} href={href} mark={mark} />;
  return allFree ? list : <ReaderAccess source={source}>{list}</ReaderAccess>;
}

type Mark = (chapter: Item) => "free" | "part" | "lock" | "none";
type ListProps = { chapters: Item[]; href: (slug: string) => string; mark: Mark };

function ChapterGroups({ chapters, href, mark }: ListProps) {
  if (!chapters.some((c) => c.part)) return <Chapters chapters={chapters} href={href} mark={mark} />;
  // Consecutive chapters with the same section form one group; chapters without one stand alone.
  const groups: { part?: string | null; chapters: Item[] }[] = [];
  for (const c of chapters) {
    const last = groups[groups.length - 1];
    if (last && (last.part ?? null) === (c.part ?? null)) last.chapters.push(c);
    else groups.push({ part: c.part, chapters: [c] });
  }
  return (
    <div className="flex flex-col gap-6">
      {groups.map((g) => (
        <section key={g.chapters[0]._id} className="flex flex-col gap-3">
          {g.part && <h3 className="font-display text-2xl font-semibold text-text">{g.part}</h3>}
          <Chapters chapters={g.chapters} href={href} mark={mark} />
        </section>
      ))}
    </div>
  );
}

function Chapters({ chapters, href, mark }: ListProps) {
  return (
    <ol className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white">
      {chapters.map((c) => (
        <li key={c._id}>
          <Link href={href(c.slug)} className="flex items-baseline gap-4 p-5 text-text hover:bg-ivory hover:text-text">
            <span className="w-8 shrink-0 font-display text-2xl font-bold text-gold-deep">{c.kind && c.kind !== "chapter" ? "" : c.number}</span>
            <span className="flex flex-1 flex-col gap-1">
              {c.kind && c.kind !== "chapter" && c.kind !== "front" && <span className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-deep">{chapterLabel(c)}</span>}
              <span className="text-lg font-semibold">{c.title}</span>
              {(c.scripture || c.summary) && <span className="text-sm text-muted">{[c.scripture, c.summary].filter(Boolean).join(" · ")}</span>}
            </span>
            {mark(c) === "free" && <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-gold-deep">Free</span>}
            {mark(c) === "part" && <span className="shrink-0 text-xs font-semibold uppercase tracking-[0.12em] text-gold-deep">Free preview</span>}
            {mark(c) === "lock" && <LockMark />}
          </Link>
        </li>
      ))}
    </ol>
  );
}

/**
 * The note above a chapter list: free in full, introduction and chapter 1 free,
 * or (when the 15% preview cap stops inside them) the opening of the book free.
 */
export function AccessNote({ freeInFull, capped = false }: { freeInFull: boolean; capped?: boolean }) {
  return (
    <p className="max-w-2xl rounded-xl border border-gold-soft bg-white px-5 py-4 text-[15px] text-muted">
      {freeInFull ? (
        <>
          <strong className="text-text">Free to read in full</strong> — this is our featured book.
        </>
      ) : (
        <>
          {capped ? "The opening of the book is free to read." : "The introduction and chapter 1 are free."} The rest is open to{" "}
          <Link href="/subscribe" className="font-semibold">
            library subscribers
          </Link>
          .
        </>
      )}
    </p>
  );
}
