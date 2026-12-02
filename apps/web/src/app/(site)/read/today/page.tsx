import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Today's Key",
  description: "Your key for today from Divine Keys for Spiritual Exploits.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Read"
        title="Today's Key"
        intro="Your key for today from Divine Keys for Spiritual Exploits."
      />
      <ComingSoon sprint="Sprint 3">{"Daily keys are scheduled in the CMS and shown here."}</ComingSoon>
    </>
  );
}
