import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Testimonies",
  description: "Stories of what God is doing through DKCN.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Testimonies"
        intro="Stories of what God is doing through DKCN."
      />
      <ComingSoon sprint="Sprint 2">{"Testimonies are published from the CMS."}</ComingSoon>
    </>
  );
}
