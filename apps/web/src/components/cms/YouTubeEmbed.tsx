import { youtubeId } from "@dkcn/content";

/** Privacy-enhanced YouTube player. Renders nothing for non-YouTube links. */
export function YouTubeEmbed({ url, title }: { url?: string; title: string }) {
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl bg-ink">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        className="h-full w-full"
      />
    </div>
  );
}
