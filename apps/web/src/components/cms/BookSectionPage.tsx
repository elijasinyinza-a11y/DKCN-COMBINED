import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@dkcn/ui";
import { bookSections, booksInSection, findBookSection, getBooks, type BookSection } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { BookGrid } from "./BookCard";
import { EmptyState } from "./EmptyState";
import { BookstoreNav } from "./BookstoreNav";
import { WeeklyKey } from "@/components/home/WeeklyKey";

/** Static params and metadata for /bookstore/series/[slug] and /bookstore/category/[slug]. */
export const sectionParams = (kind: BookSection["kind"]) => bookSections.filter((s) => s.kind === kind).map((s) => ({ slug: s.slug }));

export function sectionMetadata(kind: BookSection["kind"], slug: string): Metadata {
  const s = findBookSection(kind, slug);
  return s ? { title: `${s.title} — Bookstore`, description: s.intro } : {};
}

export async function BookSectionPage({ kind, slug }: { kind: BookSection["kind"]; slug: string }) {
  const section = findBookSection(kind, slug);
  if (!section) notFound();
  const books = booksInSection(await getBooks(), section.key);
  return (
    <>
      <PageHeader eyebrow={kind === "series" ? "Bookstore · Series" : "Bookstore · Category"} title={section.title} intro={section.intro} />
      <BookstoreNav current={section.key} />
      <Container className="flex flex-col gap-8 py-14 sm:py-16">
        {books.length > 0 && (
          <p className="text-sm text-subtle">
            {books.length} {books.length === 1 ? "book" : "books"}
          </p>
        )}
        {books.length ? <BookGrid books={books} /> : <EmptyState>Books will appear here.</EmptyState>}
      </Container>
      <WeeklyKey />
    </>
  );
}
