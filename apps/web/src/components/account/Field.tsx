import type { InputHTMLAttributes } from "react";
import { buttonClasses } from "@dkcn/ui";

export function Field({ label, id, hint, ...input }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-text">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className="min-h-11 rounded-sm border border-field bg-white px-4 text-[15px] text-text focus:border-gold"
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...input}
      />
      {hint && <span id={`${id}-hint`} className="text-xs text-muted">{hint}</span>}
    </div>
  );
}

export function FormMessage({ error, message }: { error?: string; message?: string }) {
  if (!error && !message) return null;
  return (
    <p role={error ? "alert" : "status"} className={`rounded-sm px-4 py-3 text-sm ${error ? "bg-error-tint text-error" : "bg-success-tint text-success"}`}>
      {error ?? message}
    </p>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={buttonClasses("primary", "disabled:cursor-wait disabled:opacity-70")}
    >
      {pending ? "Please wait…" : children}
    </button>
  );
}
