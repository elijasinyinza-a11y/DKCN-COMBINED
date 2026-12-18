import Link from "next/link";
import { bundleFormatLabel, bundleHref, bundleSaving, bundleSeparateTotal, isBundleAvailable, type BookBundle } from "@dkcn/content";
import { BookCover } from "./BookCover";
import { ComingSoon, kwacha } from "./BookCard";

/** The covers of a bundle's books, overlapping like books laid out on a table. */
export function BundleCovers({ bundle, width = 260 }: { bundle: BookBundle; width?: number }) {
  const books = bundle.books.slice(0, 4);
  const n = books.length;
  const coverWidth = n > 3 ? 38 : n === 3 ? 44 : 48;
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden px-[3%] pt-[3%]" aria-hidden="true">
      {books.map((b, i) => {
        const left = n > 1 ? (i * (100 - coverWidth)) / (n - 1) : (100 - coverWidth) / 2;
        const tilt = (i - (n - 1) / 2) * 3;
        return (
          <div
            key={b._id}
            className="absolute bottom-0"
            style={{ left: `${left}%`, width: `${coverWidth}%`, transform: `rotate(${tilt}deg)`, zIndex: i + 1 }}
          >
            <BookCover book={b} width={width} flat />
          </div>
        );
      })}
    </div>
  );
}

/** A bundle in the Bookstore: covers, title, what's in it, price and saving. */
export function BundleCard({ bundle }: { bundle: BookBundle }) {
  const saving = bundleSaving(bundle);
  const available = isBundleAvailable(bundle);
  return (
    <Link href={bundleHref(bundle)} className="group flex w-full flex-col gap-4 border-t-2 border-gold-soft bg-white p-6 text-text no-underline hover:text-text">
      <BundleCovers bundle={bundle} />
      <span className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
        {bundle.books.length} books · {bundleFormatLabel(bundle.format)}
      </span>
      <span className="font-display text-2xl font-bold leading-tight group-hover:underline">{bundle.title}</span>
      {available && bundle.priceZmw != null ? (
        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-display text-2xl font-bold">{kwacha(bundle.priceZmw)}</span>
          {saving != null && <span className="text-sm font-semibold text-gold-deep">Save {kwacha(saving)}</span>}
        </span>
      ) : (
        <ComingSoon />
      )}
    </Link>
  );
}

/**
 * A lone bundle laid out wide (owner, 18 Dec 2026: a single card left most of
 * the row empty): covers on the left, and on the right what's in it, the price
 * against buying the books one by one, and a link to the bundle.
 */
export function BundleFeature({ bundle }: { bundle: BookBundle }) {
  const saving = bundleSaving(bundle);
  const separate = bundleSeparateTotal(bundle);
  const available = isBundleAvailable(bundle);
  return (
    <Link
      href={bundleHref(bundle)}
      className="group grid w-full gap-6 border-t-2 border-gold-soft bg-white p-6 text-text no-underline hover:text-text sm:p-8 md:grid-cols-2 md:items-center md:gap-10"
    >
      <BundleCovers bundle={bundle} width={320} />
      <span className="flex flex-col gap-4">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
          {bundle.books.length} books · {bundleFormatLabel(bundle.format)}
        </span>
        <span className="font-display text-3xl font-bold leading-tight group-hover:underline">{bundle.title}</span>
        {bundle.description && <span className="text-muted">{bundle.description}</span>}
        <span className="flex flex-col gap-1 border-t border-line pt-4">
          {bundle.books.map((b) => (
            <span key={b._id} className="text-sm text-subtle">
              {b.title}
            </span>
          ))}
        </span>
        {available && bundle.priceZmw != null ? (
          <span className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-display text-3xl font-bold">{kwacha(bundle.priceZmw)}</span>
            {separate != null && saving != null && (
              <span className="text-sm text-muted">
                <span className="line-through">{kwacha(separate)}</span> bought one by one ·{" "}
                <strong className="text-gold-deep">Save {kwacha(saving)}</strong>
              </span>
            )}
          </span>
        ) : (
          <ComingSoon />
        )}
        <span className="font-semibold text-gold-deep">See the bundle →</span>
      </span>
    </Link>
  );
}

/** One bundle is shown wide; two share the row; three or more go three to a row. */
export function BundleGrid({ bundles }: { bundles: BookBundle[] }) {
  if (bundles.length === 1) return <BundleFeature bundle={bundles[0]} />;
  return (
    <ul className={`grid gap-6 sm:grid-cols-2 ${bundles.length > 2 ? "lg:grid-cols-3" : ""}`}>
      {bundles.map((b) => (
        <li key={b._id} className="flex">
          <BundleCard bundle={b} />
        </li>
      ))}
    </ul>
  );
}
