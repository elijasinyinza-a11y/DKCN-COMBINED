import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Watch",
  description: "DKCN-TV live programmes, Moments of Wisdom, on-demand teaching and DKCN News.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Watch"
        title="Watch"
        intro="DKCN-TV live programmes, Moments of Wisdom, on-demand teaching and DKCN News."
      />
      <ComingSoon sprint="Sprint 2">{"Moments of Wisdom episodes from the CMS, then live and on-demand video."}</ComingSoon>
    </>
  );
}
