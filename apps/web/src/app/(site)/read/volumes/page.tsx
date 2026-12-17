import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getLibraryBooks, getVolumes, libraryBookHref } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/cms/EmptyState";
import { BookCover } from "@/components/cms/BookCover";
import { VolumeGrid } from "@/components/dkse/VolumeGrid";

export const metadata: Metadata = {
  title: "The library",
  description: "Read Divine Keys for Spiritual Exploits and other books from Divine Keys Publishing online.",
};

export default async function VolumesPage() {
  const [volumes, books] = await Promise.all([getVolumes(), getLibraryBooks()]);
  return (
    <>
      <PageHeader
        eyebrow="Read online"
        title="The library"
        intro="Every volume of Divine Keys for Spiritual Exploits, and other books from Divine Keys Publishing as they're added. The introduction and chapter 1 of each are free to read; library subscribers read them all."
      />
      <Container className="flex flex-col gap-16 py-14">
        <section aria-labelledby="dkse-volumes" className="flex flex-col gap-8">
          <h2 id="dkse-volumes" className="font-display text-3xl font-normal tracking-tight">
            Divine Keys for Spiritual Exploits
          </h2>
          {volumes.length ? <VolumeGrid volumes={volumes} /> : <EmptyState>Volumes will appear here.</EmptyState>}
        </section>
        {books.length > 0 && (
          <section id="other-books" aria-labelledby="other-books-title" className="flex flex-col gap-8">
            <h2 id="other-books-title" className="font-display text-3xl font-semibold">
              More books
            </h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {books.map((b) => (
                <Link key={b._id} href={libraryBookHref(b)} className="group flex flex-col gap-3 text-text hover:text-text">
                  <BookCover book={b} />
                  {b.author && <span className="mt-2 text-xs text-subtle">{b.author}</span>}
                  <span className={`font-display text-xl font-semibold leading-tight group-hover:text-[#c91f32] ${b.author ? "" : "mt-2"}`}>{b.title}</span>
                  <span className="text-sm text-muted">
                    {b.chapterCount} {b.chapterCount === 1 ? "part" : "parts"}
                    {b.freeInFull ? " · Free to read" : ""}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </Container>
    </>
  );
}
