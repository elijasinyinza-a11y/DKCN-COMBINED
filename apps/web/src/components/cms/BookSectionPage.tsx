import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@dkcn/ui";
import { bookSections, booksInSection, findBookSection, getBooks, type BookSection } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { BookGrid } from "./BookCard";
import { EmptyState } from "./EmptyState";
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
  const others = bookSections.filter((s) => s.key !== section.key);
  return (
    <>
      <PageHeader eyebrow={kind === "series" ? "Bookstore · Series" : "Bookstore · Category"} title={section.title} intro={section.intro} />
      <Container className="flex flex-col gap-10 py-16 sm:py-20">
        <Link href="/bookstore" className="text-sm">
          ← All books
        </Link>
        {books.length ? <BookGrid books={books} /> : <EmptyState>Books will appear here.</EmptyState>}
        <nav aria-label="Other sections" className="flex flex-wrap items-center gap-3 border-t border-line pt-8 text-sm">
          <span className="text-subtle">Also in the Bookstore:</span>
          {others.map((s) => (
            <Link key={s.key} href={s.href} className="font-semibold">
              {s.title}
            </Link>
          ))}
        </nav>
      </Container>
      <WeeklyKey />
    </>
  );
}
