import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      aria-label="DKCN — Divine Keys Christian Network home"
      className="inline-flex flex-col items-start gap-1 leading-none"
    >
      <span
        className={`font-sans text-[2rem] font-extrabold tracking-[-0.065em] sm:text-[2.2rem] ${light ? "text-white" : "text-[#111]"}`}
      >
        DKCN<span className="text-[#c91f32]">.</span>
      </span>
      <span
        className={`text-[9px] font-semibold uppercase tracking-[0.19em] sm:text-[10px] ${light ? "text-white/65" : "text-black/60"}`}
      >
        Divine Keys Christian Network
      </span>
    </Link>
  );
}
