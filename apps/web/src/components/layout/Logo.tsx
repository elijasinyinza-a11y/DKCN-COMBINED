import Link from "next/link";

/** DKCN wordmark: heavy-sans "DKCN" with the full name underneath (no emblem, owner 18 Dec). */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex flex-col items-start gap-1.5 leading-none">
      <span className={`font-sans text-[1.9rem] font-extrabold leading-none tracking-[-0.05em] sm:text-[2.1rem] ${light ? "text-white" : "text-ink"}`}>
        DKCN
      </span>
      <span className={`text-[9px] font-semibold uppercase tracking-[0.19em] sm:text-[10px] ${light ? "text-white/65" : "text-subtle"}`}>
        Divine Keys Christian Network
      </span>
    </Link>
  );
}
