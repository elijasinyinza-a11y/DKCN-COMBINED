import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { chapterHref, chapterLabel, getChapter, getSiteSettings, volumeHref } from "@dkcn/content";
import { RichText } from "@/components/cms/RichText";
import { EmptyState } from "@/components/cms/EmptyState";
import { ReadingTracker } from "@/components/dkse/ReadingTracker";
import { LockedChapter } from "@/components/reading/LockedChapter";
import { SubscribePanel } from "@/components/reading/SubscribePanel";
import { plansFromSettings } from "@/lib/reading/plans";
import { formatKwacha } from "@/lib/payments/designations";

type Props = { params: Promise<{ volume: string; chapter: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { volume, chapter } = await params;
  const c = await getChapter(volume, chapter);
  return c ? { title: `${c.title} · Volume ${c.volume.number}`, description: c.summary } : {};
}

export default async function ChapterPage({ params }: Props) {
  const { volume, chapter } = await params;
  const [c, settings] = await Promise.all([getChapter(volume, chapter), getSiteSettings()]);
  if (!c) notFound();
  const monthly = plansFromSettings(settings)[0];
  const priceFrom = monthly ? `${formatKwacha(monthly.price)} a month` : null;
  const freeInFull = !!c.freeVolume && c.freeVolume._id === c.volume._id;
  const otherFreeVolume = freeInFull ? null : c.freeVolume;
  return (
    <article>
      <ReadingTracker volume={c.volume} chapter={{ slug: c.slug, number: c.number, kind: c.kind, title: c.title }} />
      <header className="border-b border-line bg-sand">
        <Container className="flex max-w-[760px] flex-col gap-4 py-12">
          <Link href={volumeHref(c.volume)} className="text-sm">
            ← Volume {c.volume.number}: {c.volume.title}
          </Link>
          <Eyebrow>{chapterLabel(c)}</Eyebrow>
          <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">{c.title}</h1>
          {c.scripture && <p className="font-semibold text-gold-deep">{c.scripture}</p>}
        </Container>
      </header>
      <Container className="max-w-[760px] py-12">
        {c.locked ? (
          <LockedChapter
            volume={c.volume.slug}
            chapter={c.slug}
            priceFrom={priceFrom}
            bookSlug={c.book?.slug}
            freeVolume={otherFreeVolume}
            first={c.first && c.first.slug !== c.slug ? c.first : null}
          />
        ) : c.body?.length ? (
          <RichText value={c.body} />
        ) : (
          <EmptyState>This chapter&apos;s text hasn&apos;t been added yet.</EmptyState>
        )}
        {!c.locked && !freeInFull && c.next && (
          <SubscribePanel title="You've read the free chapter" priceFrom={priceFrom} bookSlug={c.book?.slug} freeVolume={otherFreeVolume}>
            <p>Subscribe to read the rest of Volume {c.volume.number}.</p>
          </SubscribePanel>
        )}
        <nav aria-label="Chapters" className="mt-12 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
          {c.prev ? (
            <Link href={chapterHref(c.volume.slug, c.prev.slug)} className="flex flex-col gap-1 rounded-xl border border-line bg-white p-5 text-text hover:border-gold-soft hover:text-text">
              <span className="text-xs text-subtle">← {chapterLabel(c.prev)}</span>
              <span className="font-display text-xl font-bold">{c.prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {c.next ? (
            <Link href={chapterHref(c.volume.slug, c.next.slug)} className="flex flex-col items-end gap-1 rounded-xl border border-line bg-white p-5 text-right text-text hover:border-gold-soft hover:text-text">
              <span className="text-xs text-subtle">{chapterLabel(c.next)} →</span>
              <span className="font-display text-xl font-bold">{c.next.title}</span>
            </Link>
          ) : (
            <Link href={volumeHref(c.volume)} className="flex items-center justify-end rounded-xl border border-dashed border-line p-5 text-[15px] font-semibold">
              Back to the volume →
            </Link>
          )}
        </nav>
      </Container>
    </article>
  );
}
