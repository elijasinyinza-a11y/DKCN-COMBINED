import type { ReactNode } from "react";
import { Container } from "@dkcn/ui";
import { withStop } from "@/components/PageHeader";

/** Centred card used by sign-in, sign-up and password pages. */
export function AuthCard({ title, intro, children, footer }: { title: string; intro?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Container className="flex justify-center py-16 sm:py-20">
      <div className="w-full max-w-md">
        <div className="rounded-sm border-t-2 border-gold-soft bg-white px-6 py-7 sm:px-9 sm:py-9">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">{withStop(title)}</h1>
          {intro && <p className="mt-2 leading-relaxed text-muted">{intro}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-6 text-center text-[15px] text-muted">{footer}</div>}
      </div>
    </Container>
  );
}

export function AccountsComingSoon() {
  return (
    <AuthCard title="Accounts are coming soon" intro="You'll be able to save keys, track your reading and manage your partnership here.">
      <p className="text-sm text-subtle">Daily keys and free chapters are open to everyone without an account.</p>
    </AuthCard>
  );
}
