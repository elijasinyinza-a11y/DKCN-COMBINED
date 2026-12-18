import Link from "next/link";

/**
 * DKCN wordmark: heavy-sans "DKCN" followed by a bright-red vertical line,
 * with the full name underneath (no emblem; red line added by the owner, 18 Dec).
 */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex flex-col items-start gap-1.5 leading-none">
      <span className="inline-flex items-center gap-[0.14em] text-[1.9rem] sm:text-[2.1rem]">
        <span className={`font-sans font-extrabold leading-none tracking-[-0.05em] ${light ? "text-white" : "text-ink"}`}>DKCN</span>
        <span className="block h-[0.74em] w-[0.12em] bg-gold-soft" aria-hidden="true" />
      </span>
      <span className={`text-[9px] font-semibold uppercase tracking-[0.19em] sm:text-[10px] ${light ? "text-white/65" : "text-subtle"}`}>
        Divine Keys Christian Network
      </span>
    </Link>
  );
}
