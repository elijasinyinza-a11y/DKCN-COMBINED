import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Become a Partner",
  description: "The church is most effective when believers own the platforms. Partner monthly to carry the message further.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Partner"
        title="Become a Partner"
        intro="The church is most effective when believers own the platforms. Partner monthly to carry the message further."
      />
      <ComingSoon sprint="Sprint 5">{"Monthly partnership by mobile money (Airtel, MTN) or card."}</ComingSoon>
    </>
  );
}
