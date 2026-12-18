import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { GiveForm } from "@/components/giving/GiveForm";
import { getDesignations, getGivingAmounts } from "@/lib/payments/designations";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isAdminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Become a Partner",
  description: "The church is most effective when believers own the platforms. Partner monthly to carry the message further.",
};

export default async function Page() {
  const open = isAdminConfigured && isPaymentsConfigured;
  const [amounts, designations] = open ? await Promise.all([getGivingAmounts(), getDesignations()]) : [[], []];
  return (
    <>
      <PageHeader
        eyebrow="Partner"
        title="Become a partner"
        intro="The church is most effective when believers own the platforms. Partner monthly to carry the message further."
      />
      {open ? (
        <Container className="grid gap-10 py-14 lg:grid-cols-[1fr_1.5fr]">
          <div className="flex flex-col gap-4 leading-relaxed text-muted">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-text">Partner monthly.</h2>
            <p>Choose an amount and where it goes. Give by card automatically each month, or by mobile money with a monthly one-tap reminder.</p>
            <p>
              Already a partner?{" "}
              <Link href="/partner/login" className="font-semibold">
                Sign in
              </Link>{" "}
              to see your giving.
            </p>
            <p>
              <Link href="/partner/where-your-gift-goes" className="font-semibold">
                Where your gift goes →
              </Link>
            </p>
          </div>
          <div className="h-fit rounded-sm border-t-2 border-gold-soft bg-white px-6 py-8 sm:px-10 sm:py-10">
            <GiveForm amounts={amounts} designations={designations} initialFrequency="monthly" />
          </div>
        </Container>
      ) : (
        <ComingSoon sprint="Sprint 5">{"Monthly partnership by mobile money (Airtel, MTN, Zamtel) or card opens once the payment account is connected."}</ComingSoon>
      )}
    </>
  );
}
