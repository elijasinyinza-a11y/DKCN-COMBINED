import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ProgrammeGrid } from "@/components/cms/ProgrammeGrid";

export const metadata: Metadata = {
  title: "Music Videos",
  description: "Music videos produced by Divine Keys Media.",
};

export default function MusicVideosPage() {
  return (
    <>
      <PageHeader eyebrow="Watch · Divine Keys Media" title="Music Videos" intro="Music videos produced by Divine Keys Media." />
      <ProgrammeGrid programme="music-videos" empty="Music videos will appear here.">
        <p className="max-w-2xl text-[15px] text-muted">
          Are you an artist, worship group or singer?{" "}
          <Link href="/media#work-with-us" className="font-semibold underline underline-offset-2">
            Work with Divine Keys Media
          </Link>
          .
        </p>
      </ProgrammeGrid>
    </>
  );
}
