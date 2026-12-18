import Image from "next/image";
import { Placeholder, cn } from "@dkcn/ui";
import { imageUrl, youtubeId, type SanityImage } from "@dkcn/content";

type Props = {
  image?: SanityImage;
  videoUrl?: string;
  label?: string;
  className?: string;
  width?: number;
  ratio?: "video" | "photo" | "book";
  dark?: boolean;
  priority?: boolean;
  /** "contain" shows the whole picture inside the frame instead of cropping it to fill. */
  fit?: "cover" | "contain";
};

const ratios = { video: [16, 9], photo: [4, 3], book: [2, 3] } as const;

/** A CMS image, else the YouTube thumbnail, else a labelled placeholder. */
export function Media({ image, videoUrl, label = "[Image]", className, width = 800, ratio = "photo", dark, priority, fit = "cover" }: Props) {
  const [rw, rh] = ratios[ratio];
  const height = Math.round((width * rh) / rw);
  const yt = youtubeId(videoUrl);
  const src = imageUrl(image, width, fit === "contain" ? undefined : height) ?? (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : null);
  const aspect = ratio === "video" ? "aspect-video" : ratio === "book" ? "aspect-[2/3]" : "aspect-[4/3]";
  if (!src) return <Placeholder label={label} dark={dark} className={cn(aspect, className)} />;
  return (
    <Image
      src={src}
      alt={image?.alt ?? ""}
      width={width}
      height={height}
      priority={priority}
      className={cn(aspect, "w-full rounded-sm", fit === "contain" ? "object-contain" : "object-cover", className)}
    />
  );
}
