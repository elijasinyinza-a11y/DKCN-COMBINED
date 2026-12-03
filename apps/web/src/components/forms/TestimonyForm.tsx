"use client";

import { useActionState } from "react";
import { submitTestimony, type FormResult } from "@/lib/forms/actions";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { Checkbox, Honeypot, SentNote, TextArea, TextField, Turnstile } from "./FormParts";

export function TestimonyForm() {
  const [state, action, pending] = useActionState<FormResult, FormData>(submitTestimony, {});
  if (state.ok) return <SentNote>{state.message}</SentNote>;
  const f = state.fields ?? {};
  return (
    <form action={action} className="relative flex flex-col gap-5">
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" id="name" required autoComplete="name" maxLength={120} defaultValue={f.name} hint="As you'd like it shown." />
        <TextField label="Town or country" id="location" optional maxLength={120} defaultValue={f.location} />
      </div>
      <TextField
        label="Email"
        id="email"
        type="email"
        optional
        autoComplete="email"
        maxLength={254}
        defaultValue={f.email}
        hint="Only for our team, in case we have a question. Never shown."
      />
      <TextArea label="Your testimony" id="text" required maxLength={5000} defaultValue={f.text} rows={8} />
      <Checkbox id="consent">I agree that DKCN may publish this testimony with my name and town on its website.</Checkbox>
      <Turnstile />
      <FormMessage error={state.error} />
      <div>
        <SubmitButton pending={pending}>Send testimony</SubmitButton>
      </div>
    </form>
  );
}
