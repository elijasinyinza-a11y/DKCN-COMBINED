import type { InputHTMLAttributes } from "react";

export function Field({ label, id, hint, ...input }: InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; hint?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-text">
        {label}
      </label>
      <input
        id={id}
        name={id}
        className="min-h-11 rounded-lg border border-[#8f826b] bg-white px-4 text-[15px] text-text focus:border-gold"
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
    <p role={error ? "alert" : "status"} className={`rounded-lg px-4 py-3 text-sm ${error ? "bg-[#fbe9e5] text-[#8a2a1a]" : "bg-[#e8f1e4] text-[#2d5a1f]"}`}>
      {error ?? message}
    </p>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-11 rounded-lg bg-gold px-6 font-semibold text-white hover:bg-gold-deep disabled:cursor-wait disabled:opacity-70"
    >
      {pending ? "Please wait…" : children}
    </button>
  );
}
