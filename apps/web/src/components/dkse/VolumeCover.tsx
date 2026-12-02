import { type DkseVolume } from "@dkcn/content";
import { Media } from "@/components/cms/Media";

/** A volume's cover image, or a typeset cover until one is uploaded. */
export function VolumeCover({ volume, width = 400, priority }: { volume: DkseVolume; width?: number; priority?: boolean }) {
  if (volume.cover?.asset)
    return <Media image={volume.cover} ratio="book" width={width} priority={priority} className="rounded-md shadow-[0_18px_40px_rgba(20,17,13,0.25)]" />;
  return (
    <div className="flex aspect-[2/3] w-full flex-col items-center justify-between rounded-md bg-ink p-6 text-center text-gold-soft shadow-[0_18px_40px_rgba(20,17,13,0.25)]">
      <span className="text-[11px] uppercase tracking-[0.22em]">Divine Keys for Spiritual Exploits</span>
      <span className="font-display text-6xl font-bold">{volume.number}</span>
      <span className="font-display text-xl font-bold leading-tight text-gold-pale">{volume.title}</span>
    </div>
  );
}
