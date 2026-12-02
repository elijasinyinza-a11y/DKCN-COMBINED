import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Divine Keys for Spiritual Exploits",
  description: "Read the series, unlock your daily key, and walk toward your God-ordained purpose.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Read"
        title="Divine Keys for Spiritual Exploits"
        intro="Read the series, unlock your daily key, and walk toward your God-ordained purpose."
      />
      <ComingSoon sprint="Sprint 3">{"The DKSE library \u2014 volumes, chapters and the daily key \u2014 is rebuilt here."}</ComingSoon>
    </>
  );
}
