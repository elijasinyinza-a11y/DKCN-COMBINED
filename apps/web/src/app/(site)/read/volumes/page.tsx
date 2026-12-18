import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getLibraryBooks, getVolumes, libraryBookHref } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/cms/EmptyState";
import { BookCover } from "@/components/cms/BookCover";
import { VolumeGrid } from "@/components/dkse/VolumeGrid";
import { SectionHead } from "@/components/SectionHead";
import { WeeklyKey } from "@/components/home/WeeklyKey";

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
      <section aria-labelledby="dkse-volumes" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="dkse-volumes" label="The series" title="Divine Keys for Spiritual Exploits" />
          {volumes.length ? <VolumeGrid volumes={volumes} /> : <EmptyState>Volumes will appear here.</EmptyState>}
        </Container>
      </section>
      {books.length > 0 && (
        <section id="other-books" aria-labelledby="other-books-title" className="border-t border-line bg-white py-16 sm:py-20">
          <Container>
            <SectionHead id="other-books-title" label="Divine Keys Publishing" title="More books" />
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
              {books.map((b) => (
                <Link key={b._id} href={libraryBookHref(b)} className="group flex flex-col gap-3 text-text hover:text-text">
                  <BookCover book={b} />
                  {b.author && <span className="mt-2 text-xs text-subtle">{b.author}</span>}
                  <span className={`font-display text-xl font-semibold leading-tight group-hover:text-gold ${b.author ? "" : "mt-2"}`}>{b.title}</span>
                  <span className="text-sm text-muted">
                    {b.chapterCount} {b.chapterCount === 1 ? "part" : "parts"}
                    {b.freeInFull ? " · Free to read" : ""}
                  </span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
      <WeeklyKey />
    </>
  );
}
