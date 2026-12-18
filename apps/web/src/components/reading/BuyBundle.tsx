"use client";

import { useActionState } from "react";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { startBundlePurchase, type BuyEbookState } from "@/lib/ebooks/actions";

/** Bundle page: buy an ebook set. Same payment page as a single ebook; `open` is false until online payments are connected. */
export function BuyBundle({ bundle, open }: { bundle: string; open: boolean }) {
  const [state, action, pending] = useActionState<BuyEbookState, FormData>(startBundlePurchase, {});
  if (!open) return <p className="text-sm text-subtle">Online payment opens soon.</p>;
  return (
    <div className="flex flex-col gap-3">
      <form action={action} className="flex flex-wrap items-center gap-4">
        <input type="hidden" name="bundle" value={bundle} />
        <SubmitButton pending={pending}>Buy the bundle</SubmitButton>
        <span className="text-sm text-subtle">Mobile money or card. You&apos;ll need a DKCN account.</span>
      </form>
      <div className="empty:hidden">
        <FormMessage error={state.error} />
      </div>
    </div>
  );
}
