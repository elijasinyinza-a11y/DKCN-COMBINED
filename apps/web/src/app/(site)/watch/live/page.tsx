import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "DKCN-TV Live",
  description: "Live programmes streamed on a set broadcast schedule.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Watch"
        title="DKCN-TV Live"
        intro="Live programmes streamed on a set broadcast schedule."
      />
      <ComingSoon>{"Live streaming and the programme schedule arrive once DKCN-TV Live begins broadcasting."}</ComingSoon>
      <WeeklyKey />
    </>
  );
}
