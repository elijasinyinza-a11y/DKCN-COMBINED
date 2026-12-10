import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getBooks } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { BookCover } from "@/components/cms/BookCover";
import { EmptyState } from "@/components/cms/EmptyState";
import { Button } from "@/components/Button";

export const metadata: Metadata = {
  title: "Bookstore",
  description: "Books from Divine Keys Publishing, in print and digital.",
};

export default async function BookstorePage() {
  const books = await getBooks();
  return (
    <>
      <PageHeader eyebrow="Divine Keys Publishing" title="Bookstore" intro="Books from Divine Keys Publishing, in print and digital." />
      <Container className="py-14">
        {books.length ? (
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
            {books.map((b) => (
              <Link key={b._id} href={`/bookstore/${b.slug}`} className="flex flex-col gap-3 text-text hover:text-text">
                <BookCover book={b} />
                {b.series && <span className="mt-2 text-xs text-subtle">{b.series}</span>}
                <span className={`font-display text-xl font-bold leading-tight ${b.series ? "" : "mt-2"}`}>{b.title}</span>
                {b.priceZmw != null && <span className="text-sm text-muted">K{b.priceZmw.toLocaleString("en-ZM")}</span>}
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState>Books will appear here.</EmptyState>
        )}
      </Container>
      <section className="bg-sand">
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
