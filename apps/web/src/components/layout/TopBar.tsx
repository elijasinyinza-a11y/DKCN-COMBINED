import Link from "next/link";
import { Container } from "@dkcn/ui";
import { utilityLinks } from "@dkcn/content";
import { AccountLink } from "@/components/account/AccountLink";

export function TopBar() {
  return (
    <nav aria-label="Quick links" className="hidden border-b border-white/10 bg-[#090909] text-[12px] text-white/65 sm:block">
      <Container className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 py-2">
        {utilityLinks.filter((l) => l.href !== "/partner/login").map((l) => (
          <Link key={l.href} href={l.href} className="text-white/70 transition hover:text-white">
            {l.label}
          </Link>
        ))}
        <AccountLink className="text-white/70 hover:text-white" />
        <Link
          href="/partner/give"
          className="font-semibold uppercase tracking-[0.1em] text-[#ef6672] transition hover:text-white"
        >
          Give
        </Link>
      </Container>
    </nav>
  );
}
