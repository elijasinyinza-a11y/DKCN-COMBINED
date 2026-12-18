import Link from "next/link";
import { Container } from "@dkcn/ui";
import { utilityLinks } from "@dkcn/content";
import { AccountLink } from "@/components/account/AccountLink";

export function TopBar() {
  return (
    <nav aria-label="Quick links" className="hidden border-b border-white/10 bg-ink text-[12px] text-white/65 sm:block">
      <Container className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 py-2">
        {utilityLinks.filter((l) => l.href !== "/partner/login").map((l) => (
          <Link key={l.href} href={l.href} className="text-white/70 transition hover:text-white">
            {l.label}
          </Link>
        ))}
        <AccountLink className="font-semibold text-white transition hover:text-red-ondark" />
      </Container>
    </nav>
  );
}
