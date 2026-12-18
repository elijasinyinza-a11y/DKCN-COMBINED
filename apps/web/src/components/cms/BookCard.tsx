import Link from "next/link";
import { bookReadHref, isComingSoon, isEbookForSale, type Book } from "@dkcn/content";
import { BookCover } from "./BookCover";

/** Kwacha with no decimals unless needed: K350, K99.50. */
export const kwacha = (n: number) =>
  `K${Number(n).toLocaleString("en-ZM", { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** What a book costs, format by format, for cards and lists: "Paperback K350 · Ebook K120". */
export function bookPrices(book: Book): string[] {
  return [
    ...(book.priceZmw != null ? [`Paperback ${kwacha(book.priceZmw)}`] : []),
    ...(isEbookForSale(book) ? [`Ebook ${kwacha(Number(book.ebookPriceZmw))}`] : []),
  ];
}

/** A book in a Bookstore grid. DKSE volumes show their number; any book with chapters online gets a link to read it. */
export function BookCard({ book }: { book: Book }) {
  const vol = book.volume;
  const readHref = bookReadHref(book);
  const prices = bookPrices(book);
  return (
    <div className="group flex flex-col gap-3">
      <Link href={`/bookstore/${book.slug}`} className="flex flex-col gap-3 text-text no-underline hover:text-text">
        <BookCover book={book} />
        {vol && <span className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold">Volume {vol.number}</span>}
        <span className={`font-display text-xl font-bold leading-tight group-hover:underline ${vol ? "" : "mt-2"}`}>{book.title}</span>
        {isComingSoon(book) ? (
          <ComingSoon />
        ) : (
          prices.length > 0 && <span className="text-sm text-muted">{prices.join(" · ")}</span>
        )}
      </Link>
      {readHref && (
        <Link href={readHref} className="self-start text-sm font-semibold">
          {book.featured ? "Read free online →" : "Read the first chapters free →"}
        </Link>
      )}
    </div>
  );
}

/** Label for a book listed before it can be read or bought. */
export function ComingSoon() {
  return (
    <span className="self-start rounded-sm bg-red-tint px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-gold-deep">Coming soon</span>
  );
}

export function BookGrid({ books }: { books: Book[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {books.map((b) => (
        <li key={b._id}>
          <BookCard book={b} />
        </li>
      ))}
    </ul>
  );
}
