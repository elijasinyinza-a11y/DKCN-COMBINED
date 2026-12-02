"use client";

import { useActionState, useState } from "react";
import { sendSignInLink, signIn, type FormState } from "@/app/(site)/account/actions";
import { Field, FormMessage, SubmitButton } from "./Field";

export function SignInForm({ next }: { next: string }) {
  const [mode, setMode] = useState<"password" | "link">("password");
  const [pwState, pwAction, pwPending] = useActionState<FormState, FormData>(signIn, {});
  const [linkState, linkAction, linkPending] = useActionState<FormState, FormData>(sendSignInLink, {});

  return (
    <div className="flex flex-col gap-5">
      {mode === "password" ? (
        <form action={pwAction} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={next} />
          <Field label="Email" id="email" type="email" autoComplete="email" required defaultValue={pwState.email} key={pwState.email} />
          <Field label="Password" id="password" type="password" autoComplete="current-password" required />
          <FormMessage error={pwState.error} />
          <SubmitButton pending={pwPending}>Sign in</SubmitButton>
          <a href="/account/forgot-password" className="text-sm">
            Forgot your password?
          </a>
        </form>
      ) : (
        <form action={linkAction} className="flex flex-col gap-4">
          <input type="hidden" name="next" value={next} />
          <Field label="Email" id="email" type="email" autoComplete="email" required hint="We'll email you a link that signs you in — no password needed." />
          <FormMessage {...linkState} />
          <SubmitButton pending={linkPending}>Email me a sign-in link</SubmitButton>
        </form>
      )}
      <button type="button" onClick={() => setMode(mode === "password" ? "link" : "password")} className="min-h-11 rounded-lg border border-line text-sm font-semibold text-text hover:border-gold-soft">
        {mode === "password" ? "Sign in with an email link instead" : "Sign in with a password instead"}
      </button>
    </div>
  );
}
