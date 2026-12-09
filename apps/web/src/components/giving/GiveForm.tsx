"use client";

import { useActionState, useEffect, useState } from "react";
import { startGift, type GiveState } from "@/lib/payments/actions";
import type { Designation } from "@/lib/payments/designations";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { useUser } from "@/components/account/useUser";
import { Honeypot, TextField } from "@/components/forms/FormParts";

const kwacha = (n: number) => `K${n.toLocaleString("en-ZM")}`;

function Choice({ name, value, checked, onChange, children }: { name: string; value: string; checked: boolean; onChange: (v: string) => void; children: React.ReactNode }) {
  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-4 text-center text-[15px] font-semibold transition-colors ${
        checked ? "border-gold bg-gold text-white" : "border-[#8f826b] bg-white text-text hover:border-gold"
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="sr-only" />
      {children}
    </label>
  );
}

export function GiveForm({
  amounts,
  designations,
  initialFrequency = "once",
}: {
  amounts: number[];
  designations: Designation[];
  initialFrequency?: "once" | "monthly";
}) {
  const [state, action, pending] = useActionState<GiveState, FormData>(startGift, {});
  const f = state.fields ?? {};
  const [frequency, setFrequency] = useState(f.frequency || initialFrequency);
  const [preset, setPreset] = useState<string>(f.amount && amounts.includes(Number(f.amount)) ? f.amount : f.amount ? "other" : String(amounts[1] ?? amounts[0]));
  const [custom, setCustom] = useState(f.amount && !amounts.includes(Number(f.amount)) ? f.amount : "");
  const [method, setMethod] = useState(f.method || "mobile_money");

  // Fill in name and email for signed-in givers (the page itself stays cached).
  const user = useUser();
  const [who, setWho] = useState({ name: f.name ?? "", email: f.email ?? "" });
  useEffect(() => {
    if (user && !who.email) setWho({ name: (user.user_metadata?.full_name as string) ?? "", email: user.email ?? "" });
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const amount = preset === "other" ? custom : preset;
  const monthly = frequency === "monthly";

  return (
    <form action={action} className="relative flex flex-col gap-7">
      <Honeypot />
      <input type="hidden" name="amount" value={amount} />

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-semibold text-text">How often?</legend>
        <div className="grid grid-cols-2 gap-2.5">
          <Choice name="frequency" value="once" checked={!monthly} onChange={setFrequency}>
            One-time gift
          </Choice>
          <Choice name="frequency" value="monthly" checked={monthly} onChange={setFrequency}>
            Monthly partner
          </Choice>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-semibold text-text">Amount (ZMW){monthly && " each month"}</legend>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {amounts.map((a) => (
            <Choice key={a} name="preset" value={String(a)} checked={preset === String(a)} onChange={setPreset}>
              {kwacha(a)}
            </Choice>
          ))}
          <Choice name="preset" value="other" checked={preset === "other"} onChange={setPreset}>
            Other
          </Choice>
        </div>
        {preset === "other" && (
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold text-muted">K</span>
            <input
              aria-label="Amount in kwacha"
              inputMode="decimal"
              autoFocus
              value={custom}
              onChange={(e) => setCustom(e.target.value.replace(/[^\d.]/g, ""))}
              placeholder="Amount"
              className="min-h-11 w-40 rounded-lg border border-[#8f826b] bg-white px-4 text-[15px]"
            />
          </div>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="designation" className="text-sm font-semibold text-text">
          Where should it go?
        </label>
        <select
          id="designation"
          name="designation"
          defaultValue={f.designation || designations[0]?.value}
          className="min-h-11 rounded-lg border border-[#8f826b] bg-white px-4 text-[15px] text-text"
        >
          {designations.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
        <a href="/partner/where-your-gift-goes" className="text-xs">
          Where your gift goes →
        </a>
      </div>

      {monthly && (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-sm font-semibold text-text">How will you give each month?</legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Choice name="method" value="mobile_money" checked={method === "mobile_money"} onChange={setMethod}>
              Mobile money
            </Choice>
            <Choice name="method" value="card" checked={method === "card"} onChange={setMethod}>
              Card
            </Choice>
          </div>
          <p className="text-sm text-muted">
            {method === "card"
              ? "Your card is charged automatically each month. You can stop at any time from your account."
              : "Pay now with Airtel, MTN or Zamtel. Each month we'll email you a link to give again in one tap."}
          </p>
        </fieldset>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Full name" id="name" required autoComplete="name" maxLength={120} value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} />
        <TextField label="Email" id="email" type="email" required autoComplete="email" maxLength={254} value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} hint="Your receipt is sent here." />
      </div>
      <TextField label="Mobile number" id="phone" type="tel" optional autoComplete="tel" maxLength={30} defaultValue={f.phone} hint="Speeds up mobile money payments." />

      <FormMessage error={state.error} />
      <div className="flex flex-col gap-3">
        <SubmitButton pending={pending}>
          {amount ? `Continue to pay ${kwacha(Number(amount) || 0)}${monthly ? " monthly" : ""}` : "Continue to payment"}
        </SubmitButton>
        <p className="text-xs text-subtle">
          You'll pay on Flutterwave's secure page by mobile money (Airtel, MTN, Zamtel) or card. DKCN never sees your card or PIN.
        </p>
      </div>
    </form>
  );
}
