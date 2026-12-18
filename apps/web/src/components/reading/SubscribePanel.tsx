import Link from "next/link";
import type { ReactNode } from "react";
import type { FreeBook } from "@dkcn/content";
import { Button } from "@/components/Button";
import { withStop } from "@/components/PageHeader";

/** A book sold as an ebook: where to buy it and its price ("K150"). */
export type EbookOffer = { href: string; price: string };

/**
 * Invitation to subscribe, shown after a free chapter and in place of a
 * subscribers-only chapter. Works in server and client components.
 */
export function SubscribePanel({
  title,
  children,
  priceFrom,
  signInHref,
  bookSlug,
  ebook,
  freeBook,
}: {
  title: string;
  children?: ReactNode;
  /** e.g. "K50 a month"; omitted while subscriptions aren't priced. */
  priceFrom?: string | null;
  /** Shown to signed-out readers who may already subscribe. */
  signInHref?: string;
  /** Bookstore page of this book, for the paperback. */
  bookSlug?: string | null;
  /** Set when this book is sold as an ebook (buying it opens the book online for good). */
  ebook?: EbookOffer | null;
  /** The book that is free in full, if it isn't this one. */
  freeBook?: FreeBook | null;
}) {
  return (
    <aside aria-labelledby="subscribe-panel" className="my-10 flex flex-col gap-4 rounded-sm bg-ink p-7 text-cream sm:p-9">
      <h2 id="subscribe-panel" className="font-display text-3xl font-semibold leading-tight text-cream">
        {withStop(title)}
      </h2>
      <div className="flex flex-col gap-3 text-[17px] leading-relaxed text-cream/85">
        {children}
        <p>
          A library subscription opens every ebook in the library online — every volume of Divine Keys for Spiritual Exploits and the other titles as
          they&apos;re added{priceFrom ? `, from ${priceFrom}` : ""}. Pay for 1, 3, 6 or 12 months at a time.
        </p>
        {ebook && (
          <p>
            Or buy this book as an ebook for {ebook.price}: you download your own copy (EPUB), and the whole book stays open here for good.
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button href="/subscribe">{priceFrom ? "Subscribe" : "See subscription plans"}</Button>
        {ebook && (
          <Button href={ebook.href} variant="outline-light">
            Buy the ebook — {ebook.price}
          </Button>
        )}
        {signInHref && (
          <Button href={signInHref} variant="outline-light">
            {ebook ? "Already subscribed or bought it? Sign in" : <>I&apos;m a subscriber — sign in</>}
          </Button>
        )}
        {bookSlug && (
          <Button href={`/bookstore/${bookSlug}`} variant="outline-light">
            Order the paperback
          </Button>
        )}
      </div>
      {freeBook && (
        <p className="text-[15px] text-cream/75">
          Free to read in full right now:{" "}
          <Link href={freeBook.href} className="font-semibold text-gold-pale underline underline-offset-2">
            {freeBook.volumeNumber ? `Volume ${freeBook.volumeNumber}, ` : ""}
            {freeBook.title}
          </Link>
        </p>
      )}
    </aside>
  );
}
