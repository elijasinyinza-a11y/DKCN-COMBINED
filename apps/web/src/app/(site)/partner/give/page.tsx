import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { GiveForm } from "@/components/giving/GiveForm";
import { getDesignations, getGivingAmounts } from "@/lib/payments/designations";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isAdminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Give",
  description: "Give to the work of DKCN by mobile money or card.",
};

export default async function Page() {
  const open = isAdminConfigured && isPaymentsConfigured;
  const [amounts, designations] = open ? await Promise.all([getGivingAmounts(), getDesignations()]) : [[], []];
  return (
    <>
      <PageHeader eyebrow="Partner" title="Give" intro="Give to the work of DKCN by mobile money (Airtel, MTN, Zamtel) or card." />
      {open ? (
        <Container className="py-14">
          <div className="max-w-2xl rounded-2xl border border-line bg-white p-6 sm:p-9">
            <GiveForm amounts={amounts} designations={designations} />
          </div>
        </Container>
      ) : (
        <ComingSoon sprint="Sprint 5">{"Online giving by mobile money (Airtel, MTN, Zamtel) or card opens once the payment account is connected."}</ComingSoon>
      )}
    </>
  );
}
