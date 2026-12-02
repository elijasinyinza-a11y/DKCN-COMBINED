import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Where Your Gift Goes",
  description: "How partnership and gifts are put to work.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Partner"
        title="Where Your Gift Goes"
        intro="How partnership and gifts are put to work."
      />
      <ComingSoon sprint="Sprint 2">{"A clear account of how giving supports DKCN and Global Missions."}</ComingSoon>
    </>
  );
}
