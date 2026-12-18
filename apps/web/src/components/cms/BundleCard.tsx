import Link from "next/link";
import { bundleFormatLabel, bundleHref, bundleSaving, isBundleAvailable, type BookBundle } from "@dkcn/content";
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

export function BundleGrid({ bundles }: { bundles: BookBundle[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {bundles.map((b) => (
        <li key={b._id} className="flex">
          <BundleCard bundle={b} />
        </li>
      ))}
    </ul>
  );
}
