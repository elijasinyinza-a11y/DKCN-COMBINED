import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Moments of Wisdom",
  description: "Our weekly teaching programme.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Weekly on DKCN-TV"
        title="Moments of Wisdom"
        intro="Our weekly teaching programme."
      />
      <ComingSoon sprint="Sprint 2">{"The latest episode and searchable archive are loaded from the CMS."}</ComingSoon>
    </>
  );
}
