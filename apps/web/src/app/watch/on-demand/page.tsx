import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "On Demand",
  description: "Teaching and programmes to watch whenever suits you.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Watch"
        title="On Demand"
        intro="Teaching and programmes to watch whenever suits you."
      />
      <ComingSoon sprint="Sprint 2">{"The on-demand library is loaded from the CMS."}</ComingSoon>
    </>
  );
}
