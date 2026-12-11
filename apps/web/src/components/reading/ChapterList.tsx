import Link from "next/link";
import { chapterLabel, type ChapterKind } from "@dkcn/content";
import { EmptyState } from "@/components/cms/EmptyState";

type Item = { _id: string; number: number; kind?: ChapterKind; title: string; slug: string; part?: string | null; scripture?: string; summary?: string };
type Props = { chapters: Item[]; href: (slug: string) => string; isFree: (chapter: Item) => boolean };

/**
 * The chapters of a volume or book, each marked Free or Subscribers. Books
 * divided into named sections (e.g. "Pillar I: Leadership") get a heading
 * above each section's chapters.
 */
export function ChapterList({ chapters, href, isFree }: Props) {
  if (!chapters.length) return <EmptyState>Chapters will appear here.</EmptyState>;
  if (!chapters.some((c) => c.part)) return <Chapters chapters={chapters} href={href} isFree={isFree} />;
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
          <Chapters chapters={g.chapters} href={href} isFree={isFree} />
        </section>
      ))}
    </div>
  );
}

function Chapters({ chapters, href, isFree }: Props) {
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
            <span className={`shrink-0 text-xs font-semibold uppercase tracking-[0.12em] ${isFree(c) ? "text-gold-deep" : "text-subtle"}`}>
              {isFree(c) ? "Free" : "Subscribers"}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** The note above a chapter list: free in full, or introduction and chapter 1 free. */
export function AccessNote({ freeInFull }: { freeInFull: boolean }) {
  return (
    <p className="max-w-2xl rounded-xl border border-gold-soft bg-white px-5 py-4 text-[15px] text-muted">
      {freeInFull ? (
        <>
          <strong className="text-text">Free to read in full</strong> — this is our featured book.
        </>
      ) : (
        <>
          The introduction and chapter 1 are free. The rest is open to{" "}
          <Link href="/subscribe" className="font-semibold">
            library subscribers
          </Link>
          .
        </>
      )}
    </p>
  );
}
