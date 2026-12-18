import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ProgrammeGrid } from "@/components/cms/ProgrammeGrid";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Live Worship",
  description: "Worship services and concerts recorded live, produced by Divine Keys Media.",
};

export default function LiveWorshipPage() {
  return (
    <>
      <PageHeader
        eyebrow="Divine Keys Media"
        title="Live Worship"
        intro="Worship services from our worship centres and concerts, recorded live by Divine Keys Media. Free to watch."
      />
      <ProgrammeGrid programme="worship" empty="Services and concerts will appear here.">
        <p className="max-w-2xl text-[15px] text-muted">
          Live services will stream on{" "}
          <Link href="/watch/live" className="font-semibold underline underline-offset-2">
            DKCN-TV Live
          </Link>
          ; recordings of services and concerts are added here.
        </p>
      </ProgrammeGrid>
      <WeeklyKey />
    </>
  );
}
