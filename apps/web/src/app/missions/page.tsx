import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Global Missions",
  description: "Reaching the areas of need through evangelism, outreach and humanitarian work.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Divine Keys Global Missions"
        title="Global Missions"
        intro="Reaching the areas of need through evangelism, outreach and humanitarian work."
      />
      <ComingSoon sprint="Sprint 2">{"Mission stories and reports from the CMS."}</ComingSoon>
    </>
  );
}
