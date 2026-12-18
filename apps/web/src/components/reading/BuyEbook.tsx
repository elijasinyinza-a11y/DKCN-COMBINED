"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { startEbookPurchase, type BuyEbookState } from "@/lib/ebooks/actions";

const kwacha = (n: number) => `K${n.toLocaleString("en-ZM", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

/**
 * Bookstore book page: the ebook row of the "Ways to get it" panel. Opens the
 * payment page (mobile money or card); readers who aren't signed in are asked
 * to sign in first. `open` is false until online payments are connected;
 * `available` is false until the book's chapters are online (the EPUB is built
 * from them), and then the price shows with "coming soon".
 */
export function BuyEbook({ book, price, open, available = true }: { book: string; price: number; open: boolean; available?: boolean }) {
  const [state, action, pending] = useActionState<BuyEbookState, FormData>(startEbookPurchase, {});
  return (
    <li id="ebook" className="scroll-mt-28 py-5">
      <FormatRow
        name="Ebook (EPUB)"
        price={kwacha(price)}
        note="Opens on any phone, tablet or e-reader (including Kindle, via Send to Kindle), and in the online reader for good. Your copy carries your name and is for your personal use."
      >
        {!available ? (
          <span className="text-sm text-subtle">Coming soon</span>
        ) : open ? (
          <form action={action}>
            <input type="hidden" name="book" value={book} />
            <SubmitButton pending={pending}>Buy the ebook</SubmitButton>
          </form>
        ) : (
          <span className="text-sm text-subtle">Online payment opens soon</span>
        )}
      </FormatRow>
      {available && open && <p className="mt-2 text-sm text-subtle">Mobile money or card. You&apos;ll need a DKCN account.</p>}
      <div className="mt-3 empty:hidden">
        <FormMessage error={state.error} />
      </div>
    </li>
  );
}

/** One format in the "Ways to get it" panel: name and note, price, then the action. */
export function FormatRow({ name, price, note, children }: { name: string; price: string; note?: string; children?: React.ReactNode }) {
  return (
    <div className="grid items-center gap-x-6 gap-y-3 sm:grid-cols-[minmax(0,1fr)_5.5rem_13rem]">
      <div className="flex flex-col gap-1">
        <span className="font-semibold text-text">{name}</span>
        {note && <span className="text-sm leading-relaxed text-subtle">{note}</span>}
      </div>
      <span className="font-display text-2xl font-bold text-text sm:text-right">{price}</span>
      <div className="sm:justify-self-end">{children}</div>
    </div>
  );
}
