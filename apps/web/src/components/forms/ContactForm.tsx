"use client";

import { useActionState } from "react";
import { submitContactMessage, type FormResult } from "@/lib/forms/actions";
import { FormMessage, SubmitButton } from "@/components/account/Field";
import { Honeypot, SentNote, TextArea, TextField, Turnstile } from "./FormParts";

/** `subject` pre-fills the subject, e.g. for production enquiries from the Divine Keys Media page. */
export function ContactForm({ subject }: { subject?: string } = {}) {
  const [state, action, pending] = useActionState<FormResult, FormData>(submitContactMessage, {});
  if (state.ok) return <SentNote>{state.message}</SentNote>;
  const f = state.fields ?? {};
  return (
    <form action={action} className="relative flex flex-col gap-5">
      <Honeypot />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" id="name" required autoComplete="name" maxLength={120} defaultValue={f.name} />
        <TextField label="Email" id="email" type="email" required autoComplete="email" maxLength={254} defaultValue={f.email} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Phone" id="phone" type="tel" optional autoComplete="tel" maxLength={30} defaultValue={f.phone} />
        <TextField label="Subject" id="subject" optional maxLength={200} defaultValue={f.subject ?? subject} />
      </div>
      <TextArea label="Message" id="message" required maxLength={5000} defaultValue={f.message} />
      <Turnstile />
      <FormMessage error={state.error} />
      <div>
        <SubmitButton pending={pending}>Send message</SubmitButton>
      </div>
    </form>
  );
}
