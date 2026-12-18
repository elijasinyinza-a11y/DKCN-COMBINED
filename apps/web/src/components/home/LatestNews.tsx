import Link from "next/link";
import { Container } from "@dkcn/ui";
import { formatDate, getNewsStories, newsSectionLabel, youtubeId, type NewsStory } from "@dkcn/content";
import { NewsImage } from "@/components/cms/NewsImage";
import { PlayBadge } from "@/components/cms/PlayBadge";
import { SectionHead } from "@/components/SectionHead";

function Meta({ story }: { story: NewsStory }) {
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <span className="font-semibold uppercase tracking-[0.15em] text-gold">{newsSectionLabel(story.section)}</span>
      <span className="text-subtle">
        {story.place ? `${story.place} · ` : ""}
        {formatDate(story.date)}
      </span>
      {story.kind === "perspective" && <span className="text-subtle">· Opinion</span>}
      {story.candidate && <span className="bg-red-tint px-1.5 font-semibold text-gold-deep">Candidate · not on the live site</span>}
    </span>
  );
}

/** "Latest from DKCN." — lead story with a list of recent stories beside it. */
export async function LatestNews() {
  const [lead, ...rest] = await getNewsStories({ limit: 5 });
  if (!lead) return null;
  return (
    <section aria-labelledby="latest" className="py-16 sm:py-20">
      <Container>
        <SectionHead id="latest" label="DKCN News" title="Latest from DKCN." link={{ href: "/watch/news", text: "All stories" }} />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-0">
          <Link href={`/watch/news/${lead.slug}`} className="flex flex-col gap-4 text-text hover:text-text lg:border-r lg:border-line lg:pr-10">
            <span className="relative block">
              <NewsImage story={lead} width={1100} priority className="rounded-none" />
              {youtubeId(lead.videoUrl) && <PlayBadge />}
            </span>
            <Meta story={lead} />
            <span className="font-display text-3xl font-bold leading-[1.08] sm:text-[2.6rem]">{lead.title}</span>
            <span className="font-display text-lg leading-relaxed text-muted sm:text-xl">{lead.summary}</span>
          </Link>
          <ul className="flex flex-col lg:pl-10">
            {rest.map((s) => (
              <li key={s._id} className="border-b border-line py-5 first:pt-0 last:border-b-0">
                <Link href={`/watch/news/${s.slug}`} className="grid grid-cols-[120px_minmax(0,1fr)] gap-4 text-text hover:text-text sm:grid-cols-[150px_minmax(0,1fr)]">
                  <span className="relative block">
                    <NewsImage story={s} width={320} className="rounded-none" />
                  </span>
                  <span className="flex flex-col gap-2">
                    <Meta story={s} />
                    <span className="font-display text-xl font-bold leading-snug">{s.title}</span>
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
