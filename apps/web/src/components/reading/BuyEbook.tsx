"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { startEbookPurchase, type BuyEbookState } from "@/lib/ebooks/actions";

const kwacha = (n: number) => `K${n.toLocaleString("en-ZM", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

/**
 * Bookstore book page: buy the ebook. Opens the payment page (mobile money or
 * card); readers who aren't signed in are asked to sign in first. `open` is
 * false until online payments are connected; `available` is false until the
 * book's chapters are online (the EPUB is built from them), and then the price
 * shows with "coming soon".
 */
export function BuyEbook({ book, price, open, available = true }: { book: string; price: number; open: boolean; available?: boolean }) {
  const [state, action, pending] = useActionState<BuyEbookState, FormData>(startEbookPurchase, {});
  return (
    <section id="ebook" aria-labelledby="ebook-title" className="max-w-2xl scroll-mt-28 rounded-sm border border-gold-soft bg-white p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="ebook-title" className="font-display text-2xl font-semibold">
          Ebook.
        </h2>
        <span className="font-display text-3xl font-bold">{kwacha(price)}</span>
      </div>
      <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] text-muted">
        <li>Download it as an EPUB, which opens on any phone, tablet or e-reader (including Kindle, via Send to Kindle).</li>
        <li>Read it in the online reader on any device, for good.</li>
        <li>Your copy carries your name and is for your personal use.</li>
      </ul>
      <div className="mt-4 empty:hidden">
        <FormMessage error={state.error} />
      </div>
      {!available ? (
        <p className="mt-5 text-sm text-subtle">Ebook coming soon — it can be bought here once the book is in the online library.</p>
      ) : open ? (
        <form action={action} className="mt-5 flex flex-wrap items-center gap-4">
          <input type="hidden" name="book" value={book} />
          <SubmitButton pending={pending}>Buy the ebook</SubmitButton>
          <span className="text-sm text-subtle">Mobile money or card. You&apos;ll need a DKCN account.</span>
        </form>
      ) : (
        <p className="mt-5 text-sm text-subtle">Online payment opens soon.</p>
      )}
    </section>
  );
}
