"use client";

import Script from "next/script";
import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

const inputClass = "min-h-11 rounded-lg border border-[#8f826b] bg-white px-4 text-[15px] text-text focus:border-gold";

export function TextField({
  label,
  id,
  hint,
  optional,
  ...input
}: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; hint?: string; optional?: boolean }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-text">
        {label} {optional && <span className="font-normal text-subtle">(optional)</span>}
      </label>
      <input id={id} name={id} className={inputClass} aria-describedby={hint ? `${id}-hint` : undefined} {...input} />
      {hint && <span id={`${id}-hint`} className="text-xs text-muted">{hint}</span>}
    </div>
  );
}

export function TextArea({
  label,
  id,
  hint,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; id: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-text">
        {label}
      </label>
      <textarea id={id} name={id} rows={6} className={`${inputClass} py-3 leading-relaxed`} aria-describedby={hint ? `${id}-hint` : undefined} {...rest} />
      {hint && <span id={`${id}-hint`} className="text-xs text-muted">{hint}</span>}
    </div>
  );
}

export function Checkbox({ id, children, defaultChecked }: { id: string; children: React.ReactNode; defaultChecked?: boolean }) {
  return (
    <label htmlFor={id} className="flex items-start gap-3 text-[15px] leading-snug text-text">
      <input id={id} name={id} type="checkbox" defaultChecked={defaultChecked} className="mt-0.5 size-5 shrink-0 accent-[#92600a]" />
      <span>{children}</span>
    </label>
  );
}

/** Hidden from people and screen readers; bots that fill every field are dropped on the server. */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label htmlFor="website">Leave this empty</label>
      <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** Cloudflare Turnstile check, shown only when its site key is set. */
export function Turnstile() {
  if (!turnstileSiteKey) return null;
  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />
      <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-theme="light" />
    </>
  );
}

/** Replaces a form with a thank-you note once it has been sent. */
export function SentNote({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" className="rounded-2xl border border-gold-soft bg-white p-8">
      <p className="font-display text-2xl font-semibold text-text">Thank you</p>
      <p className="mt-2 leading-relaxed text-muted">{children}</p>
    </div>
  );
}
