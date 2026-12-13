"use client";

import { useActionState, useState } from "react";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { Checkbox, Honeypot, SentNote, TextArea, TextField } from "@/components/forms/FormParts";
import { applyToCircle, startCircleMembership, startCircleUpgrade, updateCircleProfile, type CircleFormState } from "@/lib/circle/actions";

export type CircleProfileValues = {
  full_name?: string;
  business_name?: string;
  sector?: string;
  town?: string;
  whatsapp?: string;
  wants_to_learn?: string;
  can_offer?: string;
  in_directory?: boolean;
  tier?: string;
};

export type TierOption = { tier: "associate" | "general" | "premium"; label: string; price: number | null; points: string[] };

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

/** Choose Associate, General or Premium (radio cards). */
function TierChoice({ tiers, value, onChange }: { tiers: TierOption[]; value: string; onChange: (t: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-semibold text-text">Membership category</legend>
      <div className="grid gap-3 md:grid-cols-3">
        {tiers.map((t) => {
          const checked = t.tier === value;
          return (
            <label
              key={t.tier}
              className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-5 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${
                checked ? "border-gold bg-[#fbf3e2]" : "border-[#8f826b] bg-white hover:border-gold"
              }`}
            >
              <input type="radio" name="tier" value={t.tier} checked={checked} onChange={() => onChange(t.tier)} required className="sr-only" />
              <span className="text-[15px] font-semibold text-text">{t.label}</span>
              {t.price != null && (
                <span className="font-display text-3xl font-bold text-text">
                  {kwacha(t.price)}
                  <span className="font-sans text-sm font-normal text-muted"> a year</span>
                </span>
              )}
              <span className="text-sm leading-relaxed text-muted">{t.points.join(" · ")}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Join form: the application the team reviews, with the category asked for. */
export function CircleApplyForm({ initial, tiers }: { initial: CircleProfileValues; tiers: TierOption[] }) {
  const [state, action, pending] = useActionState<CircleFormState, FormData>(applyToCircle, {});
  const [tier, setTier] = useState(state.fields?.tier || initial.tier || "general");
  if (state.ok) return <SentNote>{state.message ?? "Thank you. Your application has been sent."}</SentNote>;
  return (
    <form action={action} className="relative flex flex-col gap-5">
      <Honeypot />
      <TierChoice tiers={tiers} value={tier} onChange={setTier} />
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

/** Approved applicants and members: pay for a year in their approved category. */
export function CirclePayForm({ plan, open, renew }: { plan: { tier: string; label: string; price: number } | null; open: boolean; renew?: boolean }) {
  const [state, action, pending] = useActionState<CircleFormState, FormData>(startCircleMembership, {});
  if (!plan) {
    return <p className="rounded-lg border border-dashed border-line bg-white px-4 py-3 text-[15px] text-muted">Membership prices will be announced soon. We&apos;ll let you know by email.</p>;
  }
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="tier" value={plan.tier} />
      <p className="flex items-baseline justify-between gap-4 rounded-xl border border-gold bg-[#fbf3e2] p-5">
        <span className="text-[15px] font-semibold text-text">{plan.label} membership, 1 year</span>
        <span className="font-display text-3xl font-bold text-text">{kwacha(plan.price)}</span>
      </p>
      <FormMessage error={state.error} />
      {open ? (
        <div className="flex flex-col gap-3">
          <div>
            <SubmitButton pending={pending}>{`${renew ? "Renew for a year" : "Pay and join"} — ${kwacha(plan.price)}`}</SubmitButton>
          </div>
          <p className="text-sm text-subtle">
            Pay by mobile money (Airtel, MTN, Zamtel) or card. Nothing renews automatically: we&apos;ll remind you a week before your membership ends.
            {renew ? " Any time left is kept: the new year starts when this one ends." : ""}
          </p>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line bg-white px-4 py-3 text-[15px] text-muted">Online payment opens soon. We&apos;ll let you know by email.</p>
      )}
    </form>
  );
}

/** Associate and General members: move up for the rest of the year by paying the difference. */
export function CircleUpgradeForm({ target, label, amount, years, endsAt, open }: { target: string; label: string; amount: number; years: number; endsAt: string; open: boolean }) {
  const [state, action, pending] = useActionState<CircleFormState, FormData>(startCircleUpgrade, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="target" value={target} />
      <input type="hidden" name="amount" value={amount} />
      <p className="leading-relaxed">
        Pay the difference of <strong className="text-text">{kwacha(amount)}</strong>
        {years > 1 ? ` for your ${years} paid years` : ""} and your membership becomes {label} until <strong className="text-text">{endsAt}</strong>, the same
        end date.
      </p>
      <FormMessage error={state.error} />
      {open ? (
        <div>
          <SubmitButton pending={pending}>{`Upgrade to ${label} — ${kwacha(amount)}`}</SubmitButton>
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line bg-white px-4 py-3 text-[15px] text-muted">Online payment opens soon. Contact us to upgrade in the meantime.</p>
      )}
    </form>
  );
}
