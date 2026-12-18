"use client";

import { useActionState } from "react";
import { subscribeNewsletter, type FormResult } from "@/lib/forms/actions";
import { Honeypot } from "./FormParts";
import { buttonClasses } from "@dkcn/ui";

/** Email signup (home page band, labelled by its heading). Confirmed by email (double opt-in). */
export function NewsletterForm({ labelledBy }: { labelledBy: string }) {
  const [state, action, pending] = useActionState<FormResult, FormData>(subscribeNewsletter, {});
  return (
    <form action={action} className="relative flex min-w-0 flex-[1_1_400px] flex-col gap-3.5" aria-labelledby={labelledBy}>
      <Honeypot />
      <input type="hidden" name="source" value="home" />
      {state.ok ? (
        <p role="status" className="rounded-sm bg-success-tint px-4 py-3 text-[15px] text-success">
          {state.message}
        </p>
      ) : (
        <>
          <label htmlFor="nl-email" className="text-sm font-semibold text-text">
            Your email
          </label>
          <div className="flex flex-wrap gap-2.5">
            <input
              id="nl-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              defaultValue={state.fields?.email}
              className="min-h-11 min-w-0 flex-[1_1_240px] rounded-sm border border-field bg-white px-4 text-[15px]"
            />
            <button
              type="submit"
              disabled={pending}
              className={buttonClasses("primary", "disabled:cursor-wait disabled:opacity-70")}
            >
              {pending ? "Please wait…" : "Subscribe"}
            </button>
          </div>
          {state.error && (
            <p role="alert" className="text-sm text-error">
              {state.error}
            </p>
          )}
          <p className="text-xs text-subtle">We'll send a link to confirm. Unsubscribe any time.</p>
        </>
      )}
    </form>
  );
}
