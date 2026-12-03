"use client";

import { useActionState } from "react";
import { subscribeNewsletter, type FormResult } from "@/lib/forms/actions";
import { Honeypot } from "./FormParts";

/** Home page "Stay connected" signup. Confirmed by email (double opt-in). */
export function NewsletterForm() {
  const [state, action, pending] = useActionState<FormResult, FormData>(subscribeNewsletter, {});
  return (
    <form action={action} className="relative flex min-w-0 flex-[1_1_400px] flex-col gap-3.5" aria-labelledby="newsletter">
      <h2 id="newsletter" className="font-display text-[34px] font-bold">
        Stay connected
      </h2>
      <Honeypot />
      <input type="hidden" name="source" value="home" />
      {state.ok ? (
        <p role="status" className="rounded-lg bg-[#e8f1e4] px-4 py-3 text-[15px] text-[#2d5a1f]">
          {state.message}
        </p>
      ) : (
        <>
          <label htmlFor="nl-email" className="text-sm text-muted">
            New episodes, keys and mission updates by email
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
              className="min-h-11 min-w-0 flex-[1_1_240px] rounded-lg border border-[#cdbfa3] bg-white px-4 text-[15px]"
            />
            <button
              type="submit"
              disabled={pending}
              className="min-h-11 rounded-lg bg-gold px-6 font-semibold text-white hover:bg-gold-deep disabled:cursor-wait disabled:opacity-70"
            >
              {pending ? "Please wait…" : "Subscribe"}
            </button>
          </div>
          {state.error && (
            <p role="alert" className="text-sm text-[#8a2a1a]">
              {state.error}
            </p>
          )}
          <p className="text-xs text-subtle">We'll send a link to confirm. Unsubscribe any time.</p>
        </>
      )}
    </form>
  );
}
