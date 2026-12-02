import { type Book } from "@dkcn/content";
import { Media } from "./Media";

/** The book's cover image, or a typeset cover until one is uploaded. */
export function BookCover({ book, width = 400, priority }: { book: Book; width?: number; priority?: boolean }) {
  if (book.cover?.asset) return <Media image={book.cover} ratio="book" width={width} priority={priority} className="rounded-md shadow-[0_18px_40px_rgba(20,17,13,0.25)]" />;
  return (
    <div className="flex aspect-[2/3] w-full flex-col items-center justify-center gap-3 rounded-md bg-ink p-7 text-center text-gold-soft shadow-[0_18px_40px_rgba(20,17,13,0.25)]">
      <span className="font-display text-3xl font-bold leading-tight">{book.title}</span>
      {book.edition && <span className="text-xs uppercase tracking-[0.2em]">{book.edition}</span>}
    </div>
  );
}
