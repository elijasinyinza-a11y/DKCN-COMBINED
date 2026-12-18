import Image from "next/image";
import { cn } from "@dkcn/ui";
import { imageUrl, newsPhotoUrl, newsSectionLabel, youtubeId, type NewsStory } from "@dkcn/content";

/**
 * A news story's picture, in a 16:9 frame:
 * the CMS image if the story has one, else its illustrative photo,
 * else its video's YouTube thumbnail, else a plain DKCN News panel for its
 * section, so every story has an image.
 */
export function NewsImage({
  story,
  width = 800,
  priority,
  caption = false,
  className,
}: {
  story: NewsStory;
  width?: number;
  priority?: boolean;
  /** Show the photo credit under the image (story pages). */
  caption?: boolean;
  className?: string;
}) {
  const height = Math.round((width * 9) / 16);
  const frame = cn("aspect-video w-full rounded-sm object-cover", className);
  const cms = imageUrl(story.image, width, height);
  if (cms) {
    return <Image src={cms} alt={story.image?.alt ?? ""} width={width} height={height} priority={priority} className={frame} />;
  }
  const photo = story.photo;
  if (photo) {
    const img = (
      <Image
        // Unsplash resizes and crops on its own CDN, so Next's optimiser is not needed.
        unoptimized
        src={newsPhotoUrl(photo, width, height)}
        alt={photo.alt}
        width={width}
        height={height}
        priority={priority}
        className={frame}
      />
    );
    if (!caption) return img;
    return (
      <figure className="flex flex-col gap-2">
        {img}
        <figcaption className="text-xs text-subtle">
          Illustrative photo: {photo.alt}. Photo by{" "}
          <a href={photo.creditUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {photo.credit}
          </a>{" "}
          on Unsplash.
        </figcaption>
      </figure>
    );
  }
  const thumb = newsVideoThumbnail(story);
  if (thumb) {
    return <Image src={thumb} alt="" width={width} height={height} priority={priority} className={frame} />;
  }
  return (
    <div
      role="img"
      aria-label={`${newsSectionLabel(story.section)} news`}
      className={cn(
        "flex aspect-video w-full flex-col justify-end gap-1 rounded-sm bg-gradient-to-br from-ink via-ink-soft to-gold-deep p-5 text-cream",
        className,
      )}
    >
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-pale">DKCN News</span>
      <span className="font-display text-2xl font-semibold">{newsSectionLabel(story.section)}</span>
      {story.place && <span className="text-sm text-cream-muted">{story.place}</span>}
    </div>
  );
}

/** The YouTube thumbnail of a story's video, if it has one. */
export function newsVideoThumbnail(story: NewsStory): string | null {
  const id = youtubeId(story.videoUrl);
  return id ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
}

/** The share-preview image URL for a story, if it has a picture. */
export function newsShareImage(story: NewsStory): string | null {
  return imageUrl(story.image, 1200, 630) ?? (story.photo ? newsPhotoUrl(story.photo, 1200, 630) : null) ?? newsVideoThumbnail(story);
}
