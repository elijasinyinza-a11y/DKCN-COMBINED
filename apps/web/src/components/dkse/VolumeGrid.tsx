import Link from "next/link";
import { volumeHref, type DkseVolume } from "@dkcn/content";
import { VolumeCover } from "./VolumeCover";

export function VolumeGrid({ volumes }: { volumes: DkseVolume[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {volumes.map((v) => (
        <Link key={v._id} href={volumeHref(v)} className="flex flex-col gap-2 text-text hover:text-text">
          <VolumeCover volume={v} />
          <span className="mt-2 text-xs text-subtle">
            Volume {v.number}
            {v.period ? ` · ${v.period}` : ""}
          </span>
          <span className="font-display text-xl font-bold leading-tight">{v.title}</span>
          {v.chapterCount != null && <span className="text-sm text-muted">{v.chapterCount ? `${v.chapterCount} chapters` : "Coming soon"}</span>}
        </Link>
      ))}
    </div>
  );
}
