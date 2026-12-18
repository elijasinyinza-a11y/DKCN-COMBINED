import type { Metadata } from "next";
import Link from "next/link";
import { SectionHead } from "@/components/SectionHead";
import { WeeklyKey } from "@/components/home/WeeklyKey";
import { notFound, permanentRedirect } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { bookChapterHref, getLibraryBook, getLibraryBooks, isBookChapterFree, isBookChapterAccess, volumeHref } from "@dkcn/content";
import { Button } from "@/components/Button";
import { BookCover } from "@/components/cms/BookCover";
import { AccessNote, ChapterList } from "@/components/reading/ChapterList";

type Props = { params: Promise<{ book: string }> };

export async function generateStaticParams() {
  return (await getLibraryBooks()).map((b) => ({ book: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await getLibraryBook((await params).book);
  return b ? { title: `${b.title} · Read online`, description: b.description } : {};
}

/** A book outside the DKSE series in the online library: its chapters and where to start. */
export default async function LibraryBookPage({ params }: Props) {
  const book = await getLibraryBook((await params).book);
  if (!book) notFound();
  // DKSE volumes are read under /read/volumes.
  if (book.volumeSlug) permanentRedirect(volumeHref({ slug: book.volumeSlug }));
  if (!book.chapters.length) notFound();
  // Start at the introduction (or chapter 1), skipping any preface or acknowledgements, as ebooks do.
  const first = book.chapters.find((c) => c.kind !== "front") ?? book.chapters[0];
  return (
    <>
      <section className="border-b border-line bg-white">
        <Container className="py-12 sm:py-16">
          <Link href="/read/volumes#other-books" className="text-sm">
            ← The library
          </Link>
          <div className="mt-8 grid items-start gap-12 md:grid-cols-[minmax(0,280px)_1fr]">
            <div className="mx-auto w-full max-w-[280px]">
              <BookCover book={book} priority />
            </div>
            <div className="flex flex-col gap-5">
              <Eyebrow>{book.author ? `Read online · ${book.author}` : "Read online"}</Eyebrow>
              <h1 className="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl">{book.title}</h1>
              {book.subtitle && <p className="font-display text-2xl text-muted">{book.subtitle}</p>}
              {book.description && <p className="max-w-2xl text-lg leading-relaxed text-muted">{book.description}</p>}
              <AccessNote freeInFull={book.freeInFull} capped={book.chapters.some((c) => isBookChapterAccess(book, c, book.chapters) === "part")} />
              <div className="flex flex-wrap gap-3">
                <Button href={bookChapterHref(book.slug, first.slug)}>Start reading</Button>
                <Button href={`/bookstore/${book.slug}`} variant="outline-dark">
                  Order the paperback
                </Button>
                {(book.ebookPriceZmw ?? 0) > 0 && (
                  <Button href={`/bookstore/${book.slug}#ebook`} variant="outline-dark">
                    Buy the ebook
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>
      <section aria-labelledby="chapters" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="chapters" label="Read online" title="Chapters" />
          <div className="max-w-3xl">
            <ChapterList source={{ type: "book", slug: book.slug }} chapters={book.chapters} href={(slug) => bookChapterHref(book.slug, slug)} isFree={(c) => isBookChapterFree(book, c, book.chapters)} isPart={(c) => isBookChapterAccess(book, c, book.chapters) === "part"} />
          </div>
        </Container>
      </section>
      <WeeklyKey />
    </>
  );
}
