"use client";

import { useActionState } from "react";
import { submitPrayerRequest, type FormResult } from "@/lib/forms/actions";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { Checkbox, Honeypot, SentNote, TextArea, TextField, Turnstile } from "./FormParts";

export function PrayerForm() {
  const [state, action, pending] = useActionState<FormResult, FormData>(submitPrayerRequest, {});
  if (state.ok) return <SentNote>{state.message}</SentNote>;
  const f = state.fields ?? {};
  return (
    <form action={action} className="relative flex flex-col gap-5">
      <Honeypot />
      <TextArea label="Your prayer request" id="request" required maxLength={5000} defaultValue={f.request} rows={7} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" id="name" optional autoComplete="name" maxLength={120} defaultValue={f.name} />
        <TextField label="Email" id="email" type="email" optional autoComplete="email" maxLength={254} defaultValue={f.email} />
      </div>
      <TextField label="Phone or WhatsApp" id="phone" type="tel" optional autoComplete="tel" maxLength={30} defaultValue={f.phone} />
      <Checkbox id="wants_contact">I would like someone from the team to contact me.</Checkbox>
      <Checkbox id="share">My request may be shared with the wider prayer team.</Checkbox>
      <p className="text-xs text-subtle">Unless you tick the box above, your request is kept confidential to the team that receives it.</p>
      <Turnstile />
      <FormMessage error={state.error} />
      <div>
        <SubmitButton pending={pending}>Send prayer request</SubmitButton>
      </div>
    </form>
  );
}
