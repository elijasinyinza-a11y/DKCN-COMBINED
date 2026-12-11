import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { chapterHref, chapterLabel, getVolume, getVolumes, isChapterFree } from "@dkcn/content";
import { EmptyState } from "@/components/cms/EmptyState";
import { Button } from "@/components/Button";
import { VolumeCover } from "@/components/dkse/VolumeCover";

type Props = { params: Promise<{ volume: string }> };

export async function generateStaticParams() {
  return (await getVolumes()).map((v) => ({ volume: v.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await getVolume((await params).volume);
  return v ? { title: `Volume ${v.number}: ${v.title}`, description: v.description } : {};
}

export default async function VolumePage({ params }: Props) {
  const volume = await getVolume((await params).volume);
  if (!volume) notFound();
  const first = volume.chapters[0];
  return (
    <Container className="py-14">
      <Link href="/read/volumes" className="text-sm">
        ← The library
      </Link>
      <div className="mt-8 grid items-start gap-12 md:grid-cols-[minmax(0,280px)_1fr]">
        <div className="mx-auto w-full max-w-[280px]">
          <VolumeCover volume={volume} priority />
        </div>
        <div className="flex flex-col gap-5">
          <Eyebrow>
            Volume {volume.number}
            {volume.period ? ` · ${volume.period}` : ""}
          </Eyebrow>
          <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">{volume.title}</h1>
          {volume.subtitle && <p className="font-display text-2xl text-muted">{volume.subtitle}</p>}
          {volume.description && <p className="max-w-2xl text-lg leading-relaxed text-muted">{volume.description}</p>}
          {volume.chapters.length > 0 && (
            <p className="max-w-2xl rounded-xl border border-gold-soft bg-white px-5 py-4 text-[15px] text-muted">
              {volume.freeInFull ? (
                <>
                  <strong className="text-text">Free to read in full</strong> — this is our featured book.
                </>
              ) : (
                <>
                  The first chapter is free. The rest is open to{" "}
                  <Link href="/subscribe" className="font-semibold">
                    library subscribers
                  </Link>
                  .
                </>
              )}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            {first && <Button href={chapterHref(volume.slug, first.slug)}>Start reading</Button>}
            {volume.bookSlug && (
              <Button href={`/bookstore/${volume.bookSlug}`} variant="outline-dark">
                Order the paperback
              </Button>
            )}
          </div>

          <h2 className="mt-6 font-display text-3xl font-semibold">Chapters</h2>
          {volume.chapters.length ? (
            <ol className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white">
              {volume.chapters.map((c, i) => (
                <li key={c._id}>
                  <Link href={chapterHref(volume.slug, c.slug)} className="flex items-baseline gap-4 p-5 text-text hover:bg-ivory hover:text-text">
                    <span className="w-8 shrink-0 font-display text-2xl font-bold text-gold-deep">{c.kind && c.kind !== "chapter" ? "" : c.number}</span>
                    <span className="flex flex-1 flex-col gap-1">
                      {c.kind && c.kind !== "chapter" && (
                        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-gold-deep">{chapterLabel(c)}</span>
                      )}
                      <span className="text-lg font-semibold">{c.title}</span>
                      {(c.scripture || c.summary) && (
                        <span className="text-sm text-muted">{[c.scripture, c.summary].filter(Boolean).join(" · ")}</span>
                      )}
                    </span>
                    <span className={`shrink-0 text-xs font-semibold uppercase tracking-[0.12em] ${isChapterFree(volume, i) ? "text-gold-deep" : "text-subtle"}`}>
                      {isChapterFree(volume, i) ? "Free" : "Subscribers"}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState>Chapters will appear here.</EmptyState>
          )}
        </div>
      </div>
    </Container>
  );
}
