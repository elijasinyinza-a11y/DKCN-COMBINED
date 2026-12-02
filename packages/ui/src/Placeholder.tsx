import { cn } from "./cn";

/**
 * Marks where real media (photos, video thumbnails) will go.
 * Replace with next/image once assets exist.
 */
export function Placeholder({ label, className, dark = false }: { label?: string; className?: string; dark?: boolean }) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-xl p-6 text-center text-sm",
        dark ? "bg-ink-soft text-[#8f826b]" : "bg-stone text-subtle",
        className,
      )}
    >
      {label}
    </div>
  );
}
