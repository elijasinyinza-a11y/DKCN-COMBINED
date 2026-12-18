import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import {
  bundleFormatLabel,
  bundleHref,
  bundleItemPrice,
  bundleSaving,
  bundleSeparateTotal,
  getBundle,
  getSiteSettings,
  isBundleAvailable,
  isComingSoon,
  whatsappChatHref,
} from "@dkcn/content";
import { JsonLd, siteUrl } from "@/components/JsonLd";
import { BookCover } from "@/components/cms/BookCover";
import { ComingSoon, kwacha } from "@/components/cms/BookCard";
import { BundleCovers } from "@/components/cms/BundleCard";
import { WhatsAppButton } from "@/components/SocialLinks";
import { BuyBundle } from "@/components/reading/BuyBundle";
import { WeeklyKey } from "@/components/home/WeeklyKey";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isDownloadConfigured } from "@/lib/ebooks/links";
import { isAdminConfigured } from "@/lib/supabase/admin";

type Props = { params: Promise<{ bundle: string }> };

export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await getBundle((await params).bundle);
  if (!b) return {};
  const description = b.description ?? `${b.books.map((book) => book.title).join(", ")}, together at one price.`;
  return { title: `${b.title} — Bundle`, description };
}

/** A bundle's page: the books in it, the bundle price against buying them one by one, and how to order. */
export default async function BundlePage({ params }: Props) {
  const [bundle, settings] = await Promise.all([getBundle((await params).bundle), getSiteSettings()]);
  if (!bundle) notFound();
  const available = isBundleAvailable(bundle);
  const separate = bundleSeparateTotal(bundle);
  const saving = bundleSaving(bundle);
  const ebook = bundle.format === "ebook";
  const orderHref = whatsappChatHref(settings.whatsappNumber, `Hello DKCN, I'd like to order the paperback bundle "${bundle.title}".`);
  const askHref = whatsappChatHref(settings.whatsappNumber, `Hello DKCN, I'd like to ask about the bundle "${bundle.title}".`);
  const url = `${siteUrl}${bundleHref(bundle)}`;

  return (
    <>
      {available && bundle.priceZmw != null && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Product",
            name: bundle.title,
            description: bundle.description,
            brand: { "@type": "Organization", name: "Divine Keys Publishing" },
            url,
            offers: { "@type": "Offer", price: bundle.priceZmw, priceCurrency: "ZMW", url },
          }}
        />
      )}
      <section className="border-b border-line bg-white">
        <Container className="py-10 sm:py-14">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-subtle">
              <li>
                <Link href="/bookstore">Bookstore</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/bookstore/bundles">Bundles</Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-text">
                {bundle.title}
              </li>
            </ol>
          </nav>
          <div className="mt-8 grid items-center gap-10 md:grid-cols-[minmax(0,460px)_1fr] md:gap-14">
            <BundleCovers bundle={bundle} width={320} />
            <div className="flex flex-col gap-5">
              <Eyebrow tone="red">
                Bundle · {bundle.books.length} books · {bundleFormatLabel(bundle.format)}
              </Eyebrow>
              {!available && <ComingSoon />}
              <h1 className="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl">{bundle.title}</h1>
              {bundle.description && <p className="max-w-2xl text-lg leading-relaxed text-muted">{bundle.description}</p>}

              <div className="max-w-2xl border border-t-2 border-line border-t-gold-soft bg-white p-6">
                {available && bundle.priceZmw != null ? (
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <span className="font-display text-4xl font-bold text-text">{kwacha(bundle.priceZmw)}</span>
                      {separate != null && saving != null && (
                        <span className="text-muted">
                          <span className="line-through">{kwacha(separate)}</span> bought one by one ·{" "}
                          <strong className="text-gold-deep">Save {kwacha(saving)}</strong>
                        </span>
                      )}
                    </div>
                    {ebook ? (
                      <>
                        <p className="text-sm text-subtle">
                          Each book downloads as an EPUB (any phone, tablet or e-reader, including Kindle) and opens in the online reader for good. Your copies carry your name.
                        </p>
                        <BuyBundle bundle={bundle.slug} open={isPaymentsConfigured && isDownloadConfigured() && isAdminConfigured} />
                      </>
                    ) : orderHref ? (
                      <div className="flex flex-col items-start gap-3">
                        <WhatsAppButton href={orderHref}>Order on WhatsApp</WhatsAppButton>
                        <p className="text-sm text-subtle">Online ordering is coming soon. Order the set now on WhatsApp.</p>
                      </div>
                    ) : (
                      <p className="text-sm text-subtle">Online ordering is coming soon.</p>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-start gap-3">
                    <p className="text-text">This bundle is coming soon.</p>
                    {askHref && (
                      <>
                        <p className="text-sm text-subtle">To hear when it is available, message us on WhatsApp.</p>
                        <WhatsAppButton href={askHref}>Ask on WhatsApp</WhatsAppButton>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="in-bundle" className="py-14 sm:py-16">
        <Container className="flex flex-col gap-8">
          <h2 id="in-bundle" className="border-b border-line pb-6 font-display text-4xl font-semibold leading-[1.05] tracking-[-0.01em] sm:text-5xl">
            In this bundle.
          </h2>
          <ol className="divide-y divide-line border-b border-line">
            {bundle.books.map((book) => {
              const price = bundleItemPrice(book, bundle.format);
              return (
                <li key={book._id} className="grid grid-cols-[72px_1fr] items-center gap-5 py-5 sm:grid-cols-[88px_1fr_auto]">
                  <BookCover book={book} width={176} flat />
                  <div className="flex flex-col gap-1">
                    {book.volume && <span className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">Volume {book.volume.number}</span>}
                    <Link href={`/bookstore/${book.slug}`} className="font-display text-xl font-bold leading-tight text-text hover:text-gold">
                      {book.title}
                    </Link>
                    {book.subtitle && <span className="text-sm text-muted">{book.subtitle}</span>}
                    {isComingSoon(book) && <ComingSoon />}
                  </div>
                  <span className="col-start-2 text-sm text-muted sm:col-start-auto sm:text-right">
                    {price != null ? `${kwacha(price)} on its own` : "Not yet sold on its own"}
                  </span>
                </li>
              );
            })}
          </ol>
        </Container>
      </section>
      <WeeklyKey />
    </>
  );
}
