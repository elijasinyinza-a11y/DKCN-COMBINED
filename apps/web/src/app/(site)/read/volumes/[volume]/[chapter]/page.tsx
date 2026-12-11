import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chapterHref, getChapter, getSiteSettings, volumeHref } from "@dkcn/content";
import { ChapterReader } from "@/components/reading/ChapterReader";
import { priceFromLabel } from "@/lib/reading/plans";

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
  return (
    <ChapterReader
      source={{ type: "volume", slug: c.volume.slug }}
      progress={c.volume}
      back={{ href: volumeHref(c.volume), label: `Volume ${c.volume.number}: ${c.volume.title}` }}
      restOf={`Volume ${c.volume.number}`}
      chapter={c}
      chapterHref={(slug) => chapterHref(c.volume.slug, slug)}
      bookSlug={c.book?.slug}
      ebookPrice={c.book?.ebookPriceZmw}
      freeBook={c.freeBook}
      freeInFull={!!c.freeBook && !!c.book && c.freeBook._id === c.book._id}
      priceFrom={priceFromLabel(settings)}
    />
  );
}
