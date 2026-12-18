import type { Metadata } from "next";
import Link from "next/link";
import { WeeklyKey } from "@/components/home/WeeklyKey";
import { notFound } from "next/navigation";
import { Container, Eyebrow, buttonClasses } from "@dkcn/ui";
import { bookReadHref, bookSection, getBook, getSiteSettings, imageUrl, isComingSoon, isEbookForSale, whatsappChatHref } from "@dkcn/content";
import { ComingSoon } from "@/components/cms/BookCard";
import { ShareLinks } from "@/components/ShareLinks";
import { WhatsAppButton } from "@/components/SocialLinks";
import { JsonLd, siteUrl } from "@/components/JsonLd";
import { BookCover } from "@/components/cms/BookCover";
import { RichText } from "@/components/cms/RichText";
import { BuyEbook } from "@/components/reading/BuyEbook";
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

export default async function BookPage({ params }: Props) {
  const [book, settings] = await Promise.all([getBook((await params).book), getSiteSettings()]);
  if (!book) notFound();
  const askHref = whatsappChatHref(settings.whatsappNumber, `Hello DKCN, I'd like to ask about the book "${book.title}".`);
  const section = bookSection(book);
  const readHref = bookReadHref(book);
  return (
    <>
      <section className="border-b border-line bg-white">
        <Container className="py-12 sm:py-16">
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "Book",
              name: book.title,
              author: book.author ? { "@type": "Person", name: book.author } : undefined,
              bookEdition: book.edition,
              ...(book.volume ? { isPartOf: { "@type": "BookSeries", name: section.title }, position: book.volume.number } : {}),
              description: book.description,
              image: imageUrl(book.cover, 800) ?? undefined,
              url: `${siteUrl}/bookstore/${book.slug}`,
              publisher: { "@type": "Organization", name: "Divine Keys Publishing" },
              ...(() => {
                const offers = [
                  ...(book.priceZmw != null ? [{ "@type": "Offer", name: "Paperback", price: book.priceZmw, priceCurrency: "ZMW", url: book.buyUrl ?? `${siteUrl}/bookstore/${book.slug}` }] : []),
                  ...(isEbookForSale(book) ? [{ "@type": "Offer", name: "Ebook (EPUB)", price: book.ebookPriceZmw, priceCurrency: "ZMW", url: `${siteUrl}/bookstore/${book.slug}#ebook` }] : []),
                ];
                return offers.length ? { offers: offers.length === 1 ? offers[0] : offers } : {};
              })(),
            }}
          />
          <Link href={section.href} className="text-sm">
            ← {section.title}
          </Link>
          <div className="mt-8 grid items-start gap-12 md:grid-cols-[minmax(0,320px)_1fr]">
            <BookCover book={book} priority />
            <div className="flex flex-col gap-5">
              <Eyebrow>
                <Link href={section.href} className="text-inherit hover:text-inherit hover:underline">
                  {section.key === "general" ? "Divine Keys Publishing" : section.title}
                </Link>
                {book.volume ? ` · Volume ${book.volume.number}` : ""}
                {book.edition ? ` · ${book.edition}` : ""}
              </Eyebrow>
              {isComingSoon(book) && <ComingSoon />}
              <h1 className="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl">{book.title}</h1>
              {book.subtitle && <p className="-mt-2 font-display text-2xl leading-snug text-muted">{book.subtitle}</p>}
              {book.author && <p className="text-muted">by {book.author}</p>}
              <div className="flex flex-wrap items-center gap-3 text-sm">
                {book.priceZmw != null && (
                  <span className="flex items-baseline gap-2">
                    <span className="text-muted">Paperback</span>
                    <span className="font-display text-3xl font-bold">K{book.priceZmw.toLocaleString("en-ZM")}</span>
                  </span>
                )}
                {book.formats?.map((f) => (
                  <span key={f} className="rounded-sm border border-line bg-white px-3 py-1 text-muted">
                    {formatLabel[f]}
                  </span>
                ))}
              </div>
              {book.description && <p className="max-w-2xl text-lg leading-relaxed text-muted">{book.description}</p>}
              {book.pullQuote && (
                <blockquote className="max-w-2xl border-l-2 border-gold-soft pl-5 font-display text-2xl italic leading-snug text-text">
                  &ldquo;{book.pullQuote}&rdquo;
                </blockquote>
              )}
              <div className="flex flex-wrap items-center gap-3">
                {book.buyUrl && (
                  <a href={book.buyUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses("primary")}>
                    Order the paperback
                  </a>
                )}
                {readHref && (
                  <Link href={readHref} className={buttonClasses(book.buyUrl ? "outline-dark" : "primary")}>
                    {book.featured ? "Read free online" : "Read the first chapters free"}
                  </Link>
                )}
              </div>
              {(book.ebookPriceZmw ?? 0) > 0 && (
                <BuyEbook
                  book={book.slug}
                  price={Number(book.ebookPriceZmw)}
                  available={isEbookForSale(book)}
                  open={isPaymentsConfigured && isDownloadConfigured() && isAdminConfigured}
                />
              )}
              {isComingSoon(book) && (
                <p className="text-sm text-subtle">
                  {askHref ? "This book is coming soon. To hear when it is available, message us on WhatsApp." : "This book is coming soon."}
                </p>
              )}
              {!book.buyUrl && !isComingSoon(book) && (
                <p className="text-sm text-subtle">
                  {askHref ? "Online ordering of the paperback is coming soon. To order a copy now, message us on WhatsApp." : "Online ordering of the paperback is coming soon."}
                </p>
              )}
              {askHref && (
                <WhatsAppButton href={askHref} className="self-start">
                  Ask about this book on WhatsApp
                </WhatsAppButton>
              )}
              <RichText value={book.body} />
              <div className="mt-2 flex flex-col gap-3 border-t border-line pt-6">
                <h2 className="text-sm font-semibold text-text">Share this book</h2>
                <ShareLinks url={`${siteUrl}/bookstore/${book.slug}`} text={book.subtitle ? `${book.title} — ${book.subtitle}` : book.title} label="Share this book" />
              </div>
            </div>
          </div>
        </Container>
      </section>
      <WeeklyKey />
    </>
  );
}
