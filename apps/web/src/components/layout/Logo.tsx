import Image from "next/image";
import Link from "next/link";
import logoMark from "../../../public/logo-mark.png";

/** DKCN emblem (dove over an open book, owner 10 Dec) + "DKCN" wordmark. */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-3 leading-none"
    >
      <Image src={logoMark} alt="" priority className="h-11 w-auto sm:h-12" sizes="52px" />
      <span className="flex flex-col items-start gap-1.5">
        <span className={`font-sans text-[1.9rem] font-extrabold leading-none tracking-[-0.05em] sm:text-[2.1rem] ${light ? "text-white" : "text-ink"}`}>
          DKCN
        </span>
        <span className={`text-[9px] font-semibold uppercase tracking-[0.19em] sm:text-[10px] ${light ? "text-white/65" : "text-subtle"}`}>
          Divine Keys Christian Network
        </span>
      </span>
    </Link>
  );
}
