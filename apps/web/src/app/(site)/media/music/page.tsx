import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ProgrammeGrid } from "@/components/cms/ProgrammeGrid";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Music",
  description: "Music produced by Divine Keys Media.",
};

export default function MusicPage() {
  return (
    <>
      <PageHeader eyebrow="Divine Keys Media" title="Music" intro="Music produced by Divine Keys Media." />
      <ProgrammeGrid programme="music-videos" empty="Music will appear here.">
        <p className="max-w-2xl text-[15px] text-muted">
          Are you an artist, worship group or singer?{" "}
          <Link href="/media#work-with-us" className="font-semibold underline underline-offset-2">
            Work with Divine Keys Media
          </Link>
          .
        </p>
      </ProgrammeGrid>
      <WeeklyKey />
    </>
  );
}
