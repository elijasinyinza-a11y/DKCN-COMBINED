import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow, buttonClasses } from "@dkcn/ui";
import { getBook, imageUrl } from "@dkcn/content";
import { JsonLd, siteUrl } from "@/components/JsonLd";
import { BookCover } from "@/components/cms/BookCover";
import { RichText } from "@/components/cms/RichText";

type Props = { params: Promise<{ book: string }> };

/** Pages are rendered on first visit, then cached and refreshed by revalidation. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await getBook((await params).book);
  if (!b) return {};
  const img = imageUrl(b.cover, 800);
  return { title: b.title, description: b.description, openGraph: { title: b.title, description: b.description, ...(img ? { images: [img] } : {}) } };
}

const formatLabel = { print: "Print", digital: "Digital" } as const;

export default async function BookPage({ params }: Props) {
  const book = await getBook((await params).book);
  if (!book) notFound();
  return (
    <Container className="py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Book",
          name: book.title,
          author: book.author ? { "@type": "Person", name: book.author } : undefined,
          bookEdition: book.edition,
          description: book.description,
          image: imageUrl(book.cover, 800) ?? undefined,
          url: `${siteUrl}/bookstore/${book.slug}`,
          publisher: { "@type": "Organization", name: "Divine Keys Publishing" },
          ...(book.priceZmw != null
            ? { offers: { "@type": "Offer", price: book.priceZmw, priceCurrency: "ZMW", url: book.buyUrl ?? `${siteUrl}/bookstore/${book.slug}` } }
            : {}),
        }}
      />
      <Link href="/bookstore" className="text-sm">
        ← Bookstore
      </Link>
      <div className="mt-8 grid items-start gap-12 md:grid-cols-[minmax(0,320px)_1fr]">
        <BookCover book={book} priority />
        <div className="flex flex-col gap-5">
          <Eyebrow>
            {book.series ?? "Divine Keys Publishing"}
            {book.edition ? ` · ${book.edition}` : ""}
          </Eyebrow>
          <h1 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">{book.title}</h1>
          {book.subtitle && <p className="-mt-2 font-display text-2xl leading-snug text-muted">{book.subtitle}</p>}
          {book.author && <p className="text-muted">by {book.author}</p>}
          <div className="flex flex-wrap items-center gap-3 text-sm">
            {book.priceZmw != null && <span className="font-display text-3xl font-bold">K{book.priceZmw.toLocaleString("en-ZM")}</span>}
            {book.formats?.map((f) => (
              <span key={f} className="rounded-full border border-line bg-white px-3 py-1 text-muted">
                {formatLabel[f]}
              </span>
            ))}
          </div>
          {book.description && <p className="max-w-2xl text-lg leading-relaxed text-muted">{book.description}</p>}
          {book.pullQuote && (
            <blockquote className="max-w-2xl border-l-2 border-gold pl-5 font-display text-2xl italic leading-snug text-text">
              &ldquo;{book.pullQuote}&rdquo;
            </blockquote>
          )}
          {book.buyUrl ? (
            <a href={book.buyUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("primary", "self-start")}>
              Order this book
            </a>
          ) : (
            <p className="text-sm text-subtle">Online ordering is coming soon.</p>
          )}
          <RichText value={book.body} />
        </div>
      </div>
    </Container>
  );
}
