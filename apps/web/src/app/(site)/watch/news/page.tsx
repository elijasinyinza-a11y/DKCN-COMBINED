import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "DKCN News",
  description: "News from a Kingdom perspective.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Watch"
        title="DKCN News"
        intro="News from a Kingdom perspective."
      />
      <ComingSoon sprint="After launch">{"DKCN News launches after the main site."}</ComingSoon>
    </>
  );
}
