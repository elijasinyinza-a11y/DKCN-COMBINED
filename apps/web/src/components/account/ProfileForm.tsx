"use client";

import { useActionState } from "react";
import { updateProfile, type FormState } from "@/app/(site)/account/actions";
import { Field, FormMessage, SubmitButton } from "./Field";

export function ProfileForm({ profile }: { profile: { full_name: string | null; phone: string | null; country: string | null } }) {
  const [state, action, pending] = useActionState<FormState, FormData>(updateProfile, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Full name" id="full_name" defaultValue={profile.full_name ?? ""} autoComplete="name" maxLength={120} />
      <Field label="Phone" id="phone" type="tel" defaultValue={profile.phone ?? ""} autoComplete="tel" maxLength={30} hint="Used for mobile money giving receipts later. Optional." />
      <Field label="Country" id="country" defaultValue={profile.country ?? ""} autoComplete="country-name" maxLength={60} />
      <FormMessage {...state} />
      <div>
        <SubmitButton pending={pending}>Save details</SubmitButton>
      </div>
    </form>
  );
}
