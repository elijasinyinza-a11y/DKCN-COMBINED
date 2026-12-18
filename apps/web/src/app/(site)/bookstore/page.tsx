import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { bookSections, booksInSection, getBooks, getBundles } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { BookGrid } from "@/components/cms/BookCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { BookstoreNav } from "@/components/cms/BookstoreNav";
import { BundleGrid } from "@/components/cms/BundleCard";
import { Button } from "@/components/Button";
import { SectionHead } from "@/components/SectionHead";
import { CtaBand } from "@/components/CtaBand";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Bookstore",
  description: "Books from Divine Keys Publishing, in print and digital.",
};

export default async function BookstorePage() {
  const [books, bundles] = await Promise.all([getBooks(), getBundles()]);
  const sections = bookSections.map((s) => ({ ...s, books: booksInSection(books, s.key) })).filter((s) => s.books.length);
  return (
    <>
      <PageHeader eyebrow="Divine Keys Publishing" title="Bookstore" intro="Books from Divine Keys Publishing, in print and digital." />
      <BookstoreNav current="all" />
      {bundles.length > 0 && (
        <section id="bundles" aria-labelledby="bundles-title">
          <Container className="flex flex-col gap-8 py-16 sm:py-20">
            <SectionHead
              id="bundles-title"
              label="Bundles"
              title="Book bundles"
              intro="Books sold together at one price."
              link={{ href: "/bookstore/bundles", text: "All bundles" }}
              className="mb-0"
            />
            <BundleGrid bundles={bundles.slice(0, 3)} />
          </Container>
        </section>
      )}
      {sections.length ? (
        sections.map((s, i) => (
          <section key={s.key} id={s.slug} aria-labelledby={`${s.slug}-title`} className={s.key === "dkse" ? "bg-sand" : i % 2 ? "border-t border-line bg-white" : "border-t border-line"}>
            <Container className="flex flex-col gap-8 py-16 sm:py-20">
              <SectionHead
                id={`${s.slug}-title`}
                label={s.kind === "series" ? "Series" : "Category"}
                title={s.title}
                intro={s.intro}
                link={{ href: s.href, text: s.kind === "series" ? "View the series" : `All ${s.title.toLowerCase()} books` }}
                className="mb-0"
              />
              <BookGrid books={s.books} />
            </Container>
          </section>
        ))
      ) : (
        <Container className="py-14">
          <EmptyState>Books will appear here.</EmptyState>
        </Container>
      )}
      <CtaBand
        id="writers"
        label="Divine Keys Publishing"
        title="Are you a writer?"
        text="Divine Keys Publishing offers publishing and printing services to other writers."
        actions={<Button href="/bookstore/publish-with-us">Publish with us</Button>}
      />
      <WeeklyKey />
    </>
  );
}
