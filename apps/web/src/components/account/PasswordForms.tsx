"use client";

import { useActionState } from "react";
import { requestPasswordReset, updatePassword, type FormState } from "@/app/(site)/account/actions";
import { Field, FormMessage, SubmitButton } from "./Field";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPasswordReset, {});
  if (state.message) return <FormMessage message={state.message} />;
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="Email" id="email" type="email" autoComplete="email" required />
      <FormMessage error={state.error} />
      <SubmitButton pending={pending}>Send reset link</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(updatePassword, {});
  return (
    <form action={action} className="flex flex-col gap-4">
      <Field label="New password" id="password" type="password" autoComplete="new-password" required minLength={8} hint="At least 8 characters." />
      <Field label="Confirm new password" id="confirm" type="password" autoComplete="new-password" required minLength={8} />
      <FormMessage error={state.error} />
      <SubmitButton pending={pending}>Save new password</SubmitButton>
    </form>
  );
}
