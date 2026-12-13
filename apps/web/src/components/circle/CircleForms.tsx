"use client";

import { useActionState, useState } from "react";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { Checkbox, Honeypot, SentNote, TextArea, TextField } from "@/components/forms/FormParts";
import { applyToCircle, startCircleMembership, updateCircleProfile, type CircleFormState } from "@/lib/circle/actions";
import type { CirclePlan } from "@/lib/circle/plans";

export type CircleProfileValues = {
  full_name?: string;
  business_name?: string;
  sector?: string;
  town?: string;
  whatsapp?: string;
  wants_to_learn?: string;
  can_offer?: string;
  in_directory?: boolean;
};

const kwacha = (n: number) => `K${n.toLocaleString("en-ZM", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;

function ProfileFields({ v }: { v: CircleProfileValues }) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Full name" id="full_name" required autoComplete="name" maxLength={120} defaultValue={v.full_name} />
        <TextField label="Business name" id="business_name" required autoComplete="organization" maxLength={160} defaultValue={v.business_name} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Sector" id="sector" required maxLength={80} defaultValue={v.sector} hint="e.g. Farming, Retail, Construction, ICT" />
        <TextField label="Town" id="town" required autoComplete="address-level2" maxLength={80} defaultValue={v.town} />
      </div>
      <TextField
        label="WhatsApp number"
        id="whatsapp"
        type="tel"
        required
        autoComplete="tel"
        maxLength={30}
        defaultValue={v.whatsapp}
        hint="With the country code, e.g. +260 97 123 4567"
      />
      <TextArea label="What do you want to learn?" id="wants_to_learn" required rows={4} maxLength={1000} defaultValue={v.wants_to_learn} />
      <TextArea label="What can you offer other members?" id="can_offer" required rows={4} maxLength={1000} defaultValue={v.can_offer} hint="Skills, products, services or experience you can share." />
    </>
  );
}

/** Join form: the application the team reviews. */
export function CircleApplyForm({ initial }: { initial: CircleProfileValues }) {
  const [state, action, pending] = useActionState<CircleFormState, FormData>(applyToCircle, {});
  if (state.ok) return <SentNote>{state.message ?? "Thank you. Your application has been sent."}</SentNote>;
  return (
    <form action={action} className="relative flex flex-col gap-5">
      <Honeypot />
      <ProfileFields v={{ ...initial, ...state.fields }} />
      <FormMessage error={state.error} />
      <div>
        <SubmitButton pending={pending}>Send my application</SubmitButton>
      </div>
    </form>
  );
}

/** Members' area: edit your profile and choose whether you appear in the directory. */
export function CircleProfileForm({ initial }: { initial: CircleProfileValues }) {
  const [state, action, pending] = useActionState<CircleFormState, FormData>(updateCircleProfile, {});
  return (
    <form action={action} className="flex flex-col gap-5">
      <ProfileFields v={{ ...initial, ...state.fields }} />
      <Checkbox id="in_directory" defaultChecked={initial.in_directory}>
        Show me in the member directory (other members see my name, business, sector, town, what I offer and a button to message me on WhatsApp)
      </Checkbox>
      <FormMessage error={state.error} message={state.ok ? state.message : undefined} />
      <div>
        <SubmitButton pending={pending}>Save my profile</SubmitButton>
      </div>
    </form>
  );
}

/** Approved applicants and members: choose monthly or yearly and go to checkout. */
export function CirclePayForm({ plans, open, renew }: { plans: CirclePlan[]; open: boolean; renew?: boolean }) {
  const [state, action, pending] = useActionState<CircleFormState, FormData>(startCircleMembership, {});
  const [choice, setChoice] = useState(plans.find((p) => p.months === 12)?.key ?? plans[0]?.key ?? "1");
  const chosen = plans.find((p) => p.key === choice);
  if (!plans.length) {
    return <p className="rounded-lg border border-dashed border-line bg-white px-4 py-3 text-[15px] text-muted">Membership prices will be announced soon. We&apos;ll let you know by email.</p>;
  }
  return (
    <form action={action} className="flex flex-col gap-6">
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
                <span className="text-[15px] font-semibold text-text">{p.months === 1 ? "Monthly" : "Yearly"}</span>
                <span className="font-display text-3xl font-bold text-text">{kwacha(p.price)}</span>
                <span className="text-sm text-muted">
                  {p.months === 12 ? `${kwacha(Math.round(p.perMonth * 100) / 100)} a month, paid once` : "1 month, paid once"}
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
            <SubmitButton pending={pending}>{chosen ? `${renew ? "Renew" : "Pay and join"} — ${kwacha(chosen.price)}` : "Pay and join"}</SubmitButton>
          </div>
          <p className="text-sm text-subtle">
            Pay by mobile money (Airtel, MTN, Zamtel) or card. Nothing renews automatically: we&apos;ll remind you a week before your membership ends.
            {renew ? " Any time left is kept: the new period starts when this one ends." : ""}
          </p>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line bg-white px-4 py-3 text-[15px] text-muted">Online payment opens soon. We&apos;ll let you know by email.</p>
      )}
    </form>
  );
}
