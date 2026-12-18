import { type Book } from "@dkcn/content";
import { Media } from "./Media";
import { CoverTilt } from "./CoverTilt";

/**
 * A book's cover. By default it is drawn as a 3D book from the flat cover
 * (see .book3d in globals.css). A 3D mockup image uploaded in the Studio is
 * shown as it is instead. `flat` gives the plain cover.
 */
export function BookCover({ book, width = 400, priority, flat }: { book: Book; width?: number; priority?: boolean; flat?: boolean }) {
  // A 3D mockup is shown whole (owner, 18 Dec 2026): mockups are rarely exactly
  // 2:3, so cropping it to the cover's shape cut off its edges.
  if (book.mockup?.asset)
    return (
      <CoverTilt>
        <div className="cover-tilt__face">
          <Media image={book.mockup} ratio="book" width={width} priority={priority} fit="contain" />
        </div>
      </CoverTilt>
    );
  const face = book.cover?.asset ? (
    <Media image={book.cover} ratio="book" width={width} priority={priority} className={flat ? "shadow-[0_18px_40px_rgba(20,17,13,0.25)]" : undefined} />
  ) : (
    <div
      className={`flex aspect-[2/3] w-full flex-col items-center justify-center gap-3 bg-ink p-7 text-center text-white ${
        flat ? "rounded-sm shadow-[0_18px_40px_rgba(20,17,13,0.25)]" : "rounded-r-[2px]"
      }`}
    >
      <span className="h-8 w-[2px] bg-gold-soft" aria-hidden="true" />
      <span className="font-display text-[clamp(1.1rem,9cqw,1.9rem)] font-bold leading-tight">{book.title}</span>
      {book.edition && <span className="text-xs uppercase tracking-[0.2em] text-cream-muted">{book.edition}</span>}
    </div>
  );
  if (flat) return <div className="[container-type:inline-size]">{face}</div>;
  return (
    <CoverTilt className="book3d">
      <div className="book3d__body">
        <div className="book3d__back" aria-hidden="true" />
        <div className="book3d__pages" aria-hidden="true" />
        <div className="book3d__front">{face}</div>
      </div>
    </CoverTilt>
  );
}
