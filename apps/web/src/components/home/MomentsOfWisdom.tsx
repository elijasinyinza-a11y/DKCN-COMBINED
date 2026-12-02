import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getLatestEpisodes } from "@dkcn/content";

function PlayIcon() {
  return (
    <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gold" aria-hidden="true">
      <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  );
}

export async function MomentsOfWisdom() {
  const [latest, ...previous] = await getLatestEpisodes();
  const base = "/watch/moments-of-wisdom";
  return (
    <section aria-labelledby="mow" className="py-20">
      <Container>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <Eyebrow>Weekly on DKCN-TV</Eyebrow>
            <h2 id="mow" className="font-display text-4xl font-semibold sm:text-5xl">
              Moments of Wisdom
            </h2>
          </div>
          <Link href={base} className="text-[15px] font-semibold">
            View all episodes →
          </Link>
        </div>
        <div className="flex flex-wrap gap-6">
          {latest && (
            <Link href={`${base}/${latest.slug}`} className="flex min-w-0 flex-[2_1_520px] flex-col gap-3.5 text-text hover:text-text">
              <span className="flex aspect-video items-center justify-center rounded-2xl bg-ink-soft">
                <PlayIcon />
              </span>
              <span className="text-[13px] font-semibold uppercase text-gold-deep">Latest episode · {latest.date}</span>
              <span className="font-display text-3xl font-bold">{latest.title}</span>
            </Link>
          )}
          <ul className="flex min-w-0 flex-[1_1_280px] flex-col gap-5">
            {previous.map((e) => (
              <li key={e.slug}>
                <Link href={`${base}/${e.slug}`} className="flex items-center gap-3.5 text-text hover:text-text">
                  <span className="aspect-video w-36 shrink-0 rounded-lg bg-[#3a3125]" aria-hidden="true" />
                  <span className="flex flex-col gap-1">
                    <span className="text-xs text-subtle">{e.date}</span>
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
