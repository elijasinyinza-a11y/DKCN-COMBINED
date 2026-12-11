"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { getMySubscription, startSubscription, type SubscribeState } from "@/lib/reading/actions";
import type { Plan } from "@/lib/reading/plans";

const kwacha = (n: number) => `K${n.toLocaleString("en-ZM", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });

/** Choose a plan and go to checkout. `open` is false until online payments are connected. */
export function SubscribeForm({ plans, open }: { plans: Plan[]; open: boolean }) {
  const [state, action, pending] = useActionState<SubscribeState, FormData>(startSubscription, {});
  const [choice, setChoice] = useState(plans.find((p) => p.months === 6)?.key ?? plans[0]?.key ?? "1");
  const [me, setMe] = useState<{ signedIn: boolean; endsAt: string | null } | null>(null);

  useEffect(() => {
    getMySubscription()
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  const chosen = plans.find((p) => p.key === choice);

  return (
    <form action={action} className="flex flex-col gap-6">
      {me?.endsAt && (
        <FormMessage
          message={`Your library subscription is active until ${longDate(me.endsAt)}. Paying again adds the new period after that date.`}
        />
      )}
      <fieldset>
        <legend className="mb-3 text-sm font-semibold text-text">Choose how long</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {plans.map((p) => {
            const checked = p.key === choice;
            return (
              <label
                key={p.key}
                className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                  checked ? "border-gold bg-[#fbf3e2]" : "border-[#8f826b] bg-white hover:border-gold"
                }`}
              >
                <input type="radio" name="plan" value={p.key} checked={checked} onChange={() => setChoice(p.key)} className="sr-only" />
                <span className="text-[15px] font-semibold text-text">{p.label}</span>
                <span className="font-display text-3xl font-bold text-text">{kwacha(p.price)}</span>
                <span className="text-sm text-muted">
                  {p.days ? "Paid once · a week of reading" : p.months && p.months > 1 ? `${kwacha(Math.round(p.perMonth * 100) / 100)} a month, paid once` : "Paid once"}
                  {p.saving > 0 ? ` · save ${kwacha(p.saving)}` : ""}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <FormMessage error={state.error} />

      {open ? (
        <div className="flex flex-col gap-3">
          <div>
            <SubmitButton pending={pending}>{chosen ? `${chosen.days ? "Buy the pass" : "Subscribe"} — ${kwacha(chosen.price)}` : "Subscribe"}</SubmitButton>
          </div>
          <p className="text-sm text-subtle">
            Pay by mobile money (Airtel, MTN, Zamtel) or card. Nothing renews automatically: we&apos;ll remind you before a subscription ends, and when a 7-day pass has ended.
            {me && !me.signedIn && (
              <>
                {" "}
                You&apos;ll be asked to{" "}
                <Link href="/account/sign-in?next=/subscribe" className="font-semibold">
                  sign in or create a free account
                </Link>{" "}
                first, so your subscription is linked to you.
              </>
            )}
          </p>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line bg-white px-4 py-3 text-[15px] text-muted">
          Online payment opens soon. Until then, you can read the featured book in full, and the introduction and chapter 1 of every other book, free.
        </p>
      )}
    </form>
  );
}
