import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ProgrammeGrid } from "@/components/cms/ProgrammeGrid";

export const metadata: Metadata = {
  title: "Worship Services",
  description: "Worship services from our worship centres, produced by Divine Keys Media.",
};

export default function WorshipPage() {
  return (
    <>
      <PageHeader
        eyebrow="Watch · Divine Keys Media"
        title="Worship Services"
        intro="Worship services from our worship centres, produced by Divine Keys Media. Free to watch."
      />
      <ProgrammeGrid programme="worship" empty="Worship services will appear here.">
        <p className="max-w-2xl text-[15px] text-muted">
          Live services will stream on{" "}
          <Link href="/watch/live" className="font-semibold underline underline-offset-2">
            DKCN-TV Live
          </Link>
          ; recordings are added here.
        </p>
      </ProgrammeGrid>
    </>
  );
}
