import Link from "next/link";
import { bookReadHref, isComingSoon, type Book } from "@dkcn/content";
import { BookCover } from "./BookCover";

/** A book in a Bookstore grid. DKSE volumes show their number; any book with chapters online gets a link to read it. */
export function BookCard({ book }: { book: Book }) {
  const vol = book.volume;
  const readHref = bookReadHref(book);
  return (
    <div className="flex flex-col gap-3">
      <Link href={`/bookstore/${book.slug}`} className="flex flex-col gap-3 text-text hover:text-text">
        <BookCover book={book} />
        {vol && <span className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold-deep">Volume {vol.number}</span>}
        <span className={`font-display text-xl font-bold leading-tight ${vol ? "" : "mt-2"}`}>{book.title}</span>
        {isComingSoon(book) && <ComingSoon />}
        {book.priceZmw != null && <span className="text-sm text-muted">K{book.priceZmw.toLocaleString("en-ZM")}</span>}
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
    <span className="self-start rounded-full border border-gold/40 bg-gold-pale/40 px-3 py-0.5 text-xs font-semibold uppercase tracking-[0.12em] text-gold-deep">
      Coming soon
    </span>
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
