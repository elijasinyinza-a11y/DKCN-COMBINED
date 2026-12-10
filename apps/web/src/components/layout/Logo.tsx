import Image from "next/image";
import Link from "next/link";
import logoMark from "../../../public/logo-mark.png";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      {/* Decorative: the link's name comes from the text beside it. */}
      <Image src={logoMark} alt="" priority className="h-12 w-auto" sizes="52px" />
      <span className="flex flex-col leading-[1.05]">
        <span className={`font-display text-2xl font-bold tracking-[0.04em] ${light ? "text-cream" : "text-text"}`}>
          DIVINE KEYS
        </span>
        <span className={`text-[11px] tracking-[0.22em] ${light ? "text-cream-muted" : "text-subtle"}`}>
          CHRISTIAN NETWORK
        </span>
      </span>
    </Link>
  );
}
