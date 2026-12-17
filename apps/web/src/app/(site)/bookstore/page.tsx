import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { bookSections, booksInSection, getBooks } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { BookGrid } from "@/components/cms/BookCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "Bookstore",
  description: "Books from Divine Keys Publishing, in print and digital.",
};

export default async function BookstorePage() {
  const books = await getBooks();
  const sections = bookSections.map((s) => ({ ...s, books: booksInSection(books, s.key) })).filter((s) => s.books.length);
  return (
    <>
      <PageHeader eyebrow="Divine Keys Publishing" title="Bookstore" intro="Books from Divine Keys Publishing, in print and digital." />
      {sections.length > 1 && (
        <Container className="pt-10">
          <nav aria-label="Bookstore sections" className="flex flex-wrap gap-2">
            {sections.map((s) => (
              <a
                key={s.key}
                href={`#${s.slug}`}
                className="inline-flex min-h-10 items-center rounded-full border border-line bg-white px-4 text-sm font-semibold text-text hover:border-[#c91f32] hover:text-text"
              >
                {s.title}
              </a>
            ))}
          </nav>
        </Container>
      )}
      {sections.length ? (
        sections.map((s, i) => (
          <section key={s.key} id={s.slug} aria-labelledby={`${s.slug}-title`} className={s.key === "dkse" ? "bg-[#f5f5f5]" : undefined}>
            <Container className={`flex flex-col gap-8 py-14 ${i > 0 && s.key !== "dkse" ? "border-t border-line" : ""}`}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex max-w-2xl flex-col gap-2">
                  <Eyebrow tone="red">{s.kind === "series" ? "Series" : "Category"}</Eyebrow>
                  <h2 id={`${s.slug}-title`} className="font-display text-3xl font-semibold sm:text-4xl">
                    {s.title}
                  </h2>
                  <p className="leading-relaxed text-muted">{s.intro}</p>
                </div>
                <Link href={s.href} className="text-sm font-semibold">
                  {s.kind === "series" ? "View the series" : `All ${s.title.toLowerCase()} books`} →
                </Link>
              </div>
              <BookGrid books={s.books} />
            </Container>
          </section>
        ))
      ) : (
        <Container className="py-14">
          <EmptyState>Books will appear here.</EmptyState>
        </Container>
      )}
      <section className="bg-[#f5f5f5]">
        <Container className="flex flex-wrap items-center justify-between gap-6 py-14">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold">Are you a writer?</h2>
            <p className="mt-2 leading-relaxed text-muted">Divine Keys Publishing offers publishing and printing services to other writers.</p>
          </div>
          <Button href="/bookstore/publish-with-us" variant="dark">
            Publish with us
          </Button>
        </Container>
      </section>
    </>
  );
}
