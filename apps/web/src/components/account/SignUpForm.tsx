"use client";

import { useActionState } from "react";
import { signUp, type FormState } from "@/app/(site)/account/actions";
import { Field, FormMessage, SubmitButton } from "./Field";

export function SignUpForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(signUp, {});
  if (state.message) return <FormMessage message={state.message} />;
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Full name" id="full_name" autoComplete="name" required maxLength={120} defaultValue={state.fullName} key={`n-${state.fullName}`} />
      <Field label="Email" id="email" type="email" autoComplete="email" required defaultValue={state.email} key={`e-${state.email}`} />
      <Field label="Password" id="password" type="password" autoComplete="new-password" required minLength={8} hint="At least 8 characters." />
      <FormMessage error={state.error} />
      <SubmitButton pending={pending}>Create account</SubmitButton>
    </form>
  );
}
