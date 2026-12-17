import type { ReactNode } from "react";
import { Container } from "@dkcn/ui";

/** Centred card used by sign-in, sign-up and password pages. */
export function AuthCard({ title, intro, children, footer }: { title: string; intro?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <Container className="flex justify-center py-16 sm:py-20">
      <div className="w-full max-w-md">
        <div className="border border-line bg-white p-6 shadow-[0_16px_48px_rgba(0,0,0,0.07)] sm:p-8">
          <span className="mb-4 block h-1 w-12 bg-[#c91f32]" aria-hidden="true" />
          <h1 className="font-display text-4xl font-semibold text-[#090909]">{title}</h1>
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
