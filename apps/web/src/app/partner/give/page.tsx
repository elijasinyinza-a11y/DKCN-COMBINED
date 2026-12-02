import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Give",
  description: "Give a one-time gift to the work of DKCN.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Partner"
        title="Give"
        intro="Give a one-time gift to the work of DKCN."
      />
      <ComingSoon sprint="Sprint 5">{"One-time giving by mobile money (Airtel, MTN) or card."}</ComingSoon>
    </>
  );
}
