import Link from "next/link";
import { Container } from "@dkcn/ui";
import { utilityLinks } from "@dkcn/content";
import { AccountLink } from "@/components/account/AccountLink";

export function TopBar() {
  return (
    <nav aria-label="Quick links" className="bg-ink text-[13px] text-[#e9dfc9]">
      <Container className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 py-2">
        {utilityLinks.filter((l) => l.href !== "/partner/login").map((l) => (
          <Link key={l.href} href={l.href} className="text-[#e9dfc9] hover:text-white">
            {l.label}
          </Link>
        ))}
        <AccountLink className="text-[#e9dfc9] hover:text-white" />
        <Link
          href="/partner/give"
          className="rounded-full bg-gold px-4 py-1.5 font-semibold text-white hover:bg-gold-deep hover:text-white"
        >
          Give
        </Link>
      </Container>
    </nav>
  );
}
