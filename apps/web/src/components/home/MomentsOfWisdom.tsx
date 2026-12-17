import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { episodeHref, formatDate, getEpisodes } from "@dkcn/content";
import { Media } from "@/components/cms/Media";

function PlayIcon() {
  return (
    <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#c91f32] shadow-lg" aria-hidden="true">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  );
}

export async function MomentsOfWisdom() {
  const [latest, ...previous] = await getEpisodes({ programme: "moments-of-wisdom", limit: 4 });
  const base = "/watch/moments-of-wisdom";
  return (
    <section aria-labelledby="mow" className="bg-white py-20 text-[#111]">
      <Container>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-6">
          <div className="flex flex-col gap-2">
            <Eyebrow tone="red">Weekly on DKCN-TV</Eyebrow>
            <h2 id="mow" className="font-display text-4xl font-semibold sm:text-5xl">
              Moments of Wisdom
            </h2>
          </div>
          <Link href={base} className="text-[13px] font-bold uppercase tracking-[0.1em] text-[#c91f32] hover:text-[#a91828]">
            View all episodes →
          </Link>
        </div>
        <div className="flex flex-wrap gap-6">
          {latest && (
            <Link href={episodeHref(latest)} className="flex min-w-0 flex-[2_1_520px] flex-col gap-3.5 text-[#111] hover:text-[#111]">
              <span className="relative block">
                <Media image={latest.thumbnail} videoUrl={latest.videoUrl} ratio="video" width={960} dark label="" className="rounded-sm" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <PlayIcon />
                </span>
              </span>
              <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#c91f32]">Latest episode · {formatDate(latest.date)}</span>
              <span className="font-display text-3xl font-bold">{latest.title}</span>
            </Link>
          )}
          <ul className="flex min-w-0 flex-[1_1_280px] flex-col gap-5">
            {previous.map((e) => (
              <li key={e.slug}>
                <Link href={episodeHref(e)} className="flex items-center gap-3.5 text-[#111] hover:text-[#111]">
                  <span className="w-36 shrink-0">
                    <Media image={e.thumbnail} videoUrl={e.videoUrl} ratio="video" width={288} dark label="" className="rounded-sm" />
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-xs text-black/55">{formatDate(e.date)}</span>
                    <span className="font-semibold leading-snug">{e.title}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
