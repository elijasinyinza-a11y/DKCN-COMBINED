import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bookChapterHref, bookProgressKey, chapterLabel, getBookChapter, getSiteSettings, libraryBookHref } from "@dkcn/content";
import { ChapterReader } from "@/components/reading/ChapterReader";
import { priceFromLabel } from "@/lib/reading/plans";

type Props = { params: Promise<{ book: string; chapter: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { book, chapter } = await params;
  const c = await getBookChapter(book, chapter);
  return c ? { title: `${c.title} · ${c.book.title}`, description: c.summary ?? `${chapterLabel(c)} of ${c.book.title}.` } : {};
}

export default async function BookChapterPage({ params }: Props) {
  const { book, chapter } = await params;
  const [c, settings] = await Promise.all([getBookChapter(book, chapter), getSiteSettings()]);
  if (!c) notFound();
  return (
    <ChapterReader
      source={{ type: "book", slug: c.book.slug }}
      progress={{ slug: bookProgressKey(c.book.slug), number: null, title: c.book.title }}
      back={{ href: libraryBookHref(c.book), label: c.book.title }}
      restOf={c.book.title}
      chapter={c}
      chapterHref={(slug) => bookChapterHref(c.book.slug, slug)}
      bookSlug={c.book.slug}
      ebookPrice={c.book.ebookPriceZmw}
      freeBook={c.freeBook}
      freeInFull={!!c.freeBook && c.freeBook._id === c.book._id}
      priceFrom={priceFromLabel(settings)}
    />
  );
}
