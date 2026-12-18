import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { WeeklyKey } from "@/components/home/WeeklyKey";
import { notFound } from "next/navigation";
import { Container, Eyebrow, buttonClasses } from "@dkcn/ui";
import {
  bookReadHref,
  bookSection,
  booksInSection,
  bundleFormatLabel,
  bundleHref,
  bundleSaving,
  bundlesWithBook,
  getBundles,
  isBundleAvailable,
  getBook,
  getBooks,
  getSiteSettings,
  imageUrl,
  isComingSoon,
  isEbookForSale,
  whatsappChatHref,
} from "@dkcn/content";
import { BookGrid, ComingSoon, kwacha } from "@/components/cms/BookCard";
import { ShareLinks } from "@/components/ShareLinks";
import { WhatsAppButton } from "@/components/SocialLinks";
import { JsonLd, siteUrl } from "@/components/JsonLd";
import { BookCover } from "@/components/cms/BookCover";
import { RichText } from "@/components/cms/RichText";
import { SectionHead } from "@/components/SectionHead";
import { BuyEbook, FormatRow } from "@/components/reading/BuyEbook";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isDownloadConfigured } from "@/lib/ebooks/links";
import { isAdminConfigured } from "@/lib/supabase/admin";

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

/** "2026-03-01" → "March 2026". */
function monthYear(d: string): string | null {
  const date = new Date(`${d.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * A book's shop page (redesigned 18 Dec 2026): breadcrumb, cover and title,
 * one "Ways to get it" panel listing each format with its price and action,
 * then About the book with a Details list, then more books from the same shelf.
 */
export default async function BookPage({ params }: Props) {
  const [book, settings, books, bundles] = await Promise.all([getBook((await params).book), getSiteSettings(), getBooks(), getBundles()]);
  if (!book) notFound();
  const section = bookSection(book);
  const readHref = bookReadHref(book);
  const soon = isComingSoon(book);
  const askHref = whatsappChatHref(settings.whatsappNumber, `Hello DKCN, I'd like to ask about the book "${book.title}".`);
  const orderHref = whatsappChatHref(settings.whatsappNumber, `Hello DKCN, I'd like to order the paperback of "${book.title}".`);
  const published = book.publishedAt ? monthYear(book.publishedAt) : null;
  const related = booksInSection(books, section.key)
    .filter((b) => b.slug !== book.slug)
    .slice(0, 4);
  const hasEbook = (book.ebookPriceZmw ?? 0) > 0;
  const hasFormats = book.priceZmw != null || hasEbook || Boolean(readHref);
  const url = `${siteUrl}/bookstore/${book.slug}`;
  const inBundles = bundlesWithBook(bundles, book.slug).filter(isBundleAvailable);

  const details: Array<[string, ReactNode]> = [];
  if (book.author) details.push(["Author", book.author]);
  details.push(["Publisher", "Divine Keys Publishing"]);
  details.push([section.kind === "series" ? "Series" : "Category", <Link href={section.href}>{section.title}</Link>]);
  if (book.volume) details.push(["Volume", String(book.volume.number)]);
  if (book.edition) details.push(["Edition", book.edition]);
  if (book.formats?.length) details.push(["Formats", book.formats.map((f) => formatLabel[f]).join(", ")]);
  if (published) details.push(["Published", published]);

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Book",
          name: book.title,
          author: book.author ? { "@type": "Person", name: book.author } : undefined,
          bookEdition: book.edition,
          datePublished: book.publishedAt,
          ...(book.volume ? { isPartOf: { "@type": "BookSeries", name: section.title }, position: book.volume.number } : {}),
          description: book.description,
          image: imageUrl(book.cover, 800) ?? undefined,
          url,
          publisher: { "@type": "Organization", name: "Divine Keys Publishing" },
          ...(() => {
            const offers = [
              ...(book.priceZmw != null ? [{ "@type": "Offer", name: "Paperback", price: book.priceZmw, priceCurrency: "ZMW", url: book.buyUrl ?? url }] : []),
              ...(isEbookForSale(book) ? [{ "@type": "Offer", name: "Ebook (EPUB)", price: book.ebookPriceZmw, priceCurrency: "ZMW", url: `${url}#ebook` }] : []),
            ];
            return offers.length ? { offers: offers.length === 1 ? offers[0] : offers } : {};
          })(),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Bookstore", item: `${siteUrl}/bookstore` },
            { "@type": "ListItem", position: 2, name: section.title, item: `${siteUrl}${section.href}` },
            { "@type": "ListItem", position: 3, name: book.title, item: url },
          ],
        }}
      />
      <section className="border-b border-line bg-white">
        <Container className="py-10 sm:py-14">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-subtle">
              <li>
                <Link href="/bookstore">Bookstore</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={section.href}>{section.title}</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text">
                {book.title}
              </li>
            </ol>
          </nav>
          <div className="mt-8 grid items-start gap-10 md:grid-cols-[minmax(0,320px)_1fr] md:gap-12">
            <div className="mx-auto w-full max-w-[260px] md:max-w-none">
              <BookCover book={book} priority />
            </div>
            <div className="flex flex-col gap-5">
              <Eyebrow tone="red">
                {section.key === "general" ? "Divine Keys Publishing" : section.title}
                {book.volume ? ` · Volume ${book.volume.number}` : ""}
              </Eyebrow>
              {soon && <ComingSoon />}
              <h1 className="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl">{book.title}</h1>
              {book.subtitle && <p className="-mt-2 font-display text-2xl leading-snug text-muted">{book.subtitle}</p>}
              {book.author && <p className="text-muted">by {book.author}</p>}
              {book.description && <p className="max-w-2xl text-lg leading-relaxed text-muted">{book.description}</p>}

              {soon || !hasFormats ? (
                <div className="max-w-2xl border-t-2 border-gold-soft bg-ivory p-6">
                  <p className="text-text">{soon ? "This book is coming soon." : "Ordering for this book opens soon."}</p>
                  {askHref && (
                    <>
                      <p className="mt-1 text-sm text-subtle">To hear when it is available, message us on WhatsApp.</p>
                      <WhatsAppButton href={askHref} className="mt-4">
                        Ask on WhatsApp
                      </WhatsAppButton>
                    </>
                  )}
                </div>
              ) : (
                <section aria-labelledby="formats-title" className="max-w-2xl border border-t-2 border-line border-t-gold-soft bg-white px-6">
                  <h2 id="formats-title" className="pt-5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                    Ways to get it
                  </h2>
                  <ul className="divide-y divide-line">
                    {book.priceZmw != null && (
                      <li className="py-5">
                        <FormatRow
                          name="Paperback"
                          price={kwacha(book.priceZmw)}
                          note={book.buyUrl ? undefined : orderHref ? "Online ordering is coming soon. Order a copy now on WhatsApp." : "Online ordering is coming soon."}
                        >
                          {book.buyUrl ? (
                            <a href={book.buyUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("primary")}>
                              Order the paperback
                            </a>
                          ) : (
                            orderHref && <WhatsAppButton href={orderHref}>Order on WhatsApp</WhatsAppButton>
                          )}
                        </FormatRow>
                      </li>
                    )}
                    {hasEbook && (
                      <BuyEbook
                        book={book.slug}
                        price={Number(book.ebookPriceZmw)}
                        available={isEbookForSale(book)}
                        open={isPaymentsConfigured && isDownloadConfigured() && isAdminConfigured}
                      />
                    )}
                    {readHref && (
                      <li className="py-5">
                        <FormatRow
                          name="Read online"
                          price="Free"
                          note={book.featured ? "The whole book, in the online reader." : "The first chapters, in the online reader."}
                        >
                          <Link href={readHref} className={buttonClasses("outline-dark")}>
                            {book.featured ? "Read free online" : "Read the first chapters"}
                          </Link>
                        </FormatRow>
                      </li>
                    )}
                  </ul>
                </section>
              )}
              {inBundles.length > 0 && (
                <ul className="flex max-w-2xl flex-col gap-2">
                  {inBundles.map((b) => {
                    const saving = bundleSaving(b);
                    return (
                      <li key={b._id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-red-tint px-5 py-3 text-sm">
                        <span className="text-text">
                          Also in <strong>{b.title}</strong> ({b.books.length} books, {bundleFormatLabel(b.format).toLowerCase()}) for {kwacha(Number(b.priceZmw))}
                          {saving != null ? `, saving ${kwacha(saving)}` : ""}.
                        </span>
                        <Link href={bundleHref(b)} className="font-semibold">
                          See the bundle →
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
              {!soon && hasFormats && askHref && (
                <p className="text-sm text-subtle">
                  Questions about this book?{" "}
                  <a href={askHref} target="_blank" rel="noopener noreferrer">
                    Ask us on WhatsApp<span className="sr-only"> (opens WhatsApp)</span>
                  </a>
                </p>
              )}
            </div>
          </div>
        </Container>
      </section>

      <section aria-label="About the book" className="py-14 sm:py-16">
        <Container className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-6">
            {(book.pullQuote || book.body) && <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">About the book.</h2>}
            {book.pullQuote && (
              <blockquote className="max-w-2xl border-l-2 border-gold-soft pl-5 font-display text-2xl italic leading-snug text-text">
                &ldquo;{book.pullQuote}&rdquo;
              </blockquote>
            )}
            <RichText value={book.body} />
          </div>
          <aside aria-label="Book details" className="flex flex-col gap-8 border-t-2 border-gold-soft bg-white p-7">
            <div className="flex flex-col gap-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Details</h2>
              <dl className="divide-y divide-line text-[15px]">
                {details.map(([term, value]) => (
                  <div key={term} className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5">
                    <dt className="text-subtle">{term}</dt>
                    <dd className="text-text">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="flex flex-col gap-3 border-t border-line pt-6">
              <h2 className="text-sm font-semibold text-text">Share this book</h2>
              <ShareLinks url={url} text={book.subtitle ? `${book.title} — ${book.subtitle}` : book.title} label="Share this book" />
            </div>
          </aside>
        </Container>
      </section>

      {related.length > 0 && (
        <section aria-labelledby="more-books" className="border-t border-line bg-white py-14 sm:py-16">
          <Container>
            <SectionHead
              id="more-books"
              label={section.kind === "series" ? "Series" : "Category"}
              title={`More in ${section.title}`}
              link={{ href: section.href, text: section.kind === "series" ? "View the series" : "See all" }}
            />
            <BookGrid books={related} />
          </Container>
        </section>
      )}
      <WeeklyKey />
    </>
  );
}
