import type { Metadata } from "next";
import Link from "next/link";
import { SectionHead } from "@/components/SectionHead";
import { WeeklyKey } from "@/components/home/WeeklyKey";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { chapterHref, getVolume, getVolumes, isChapterFree, isChapterAccess } from "@dkcn/content";
import { AccessNote, ChapterList } from "@/components/reading/ChapterList";
import { Button } from "@/components/Button";
import { VolumeCover } from "@/components/dkse/VolumeCover";

type Props = { params: Promise<{ volume: string }> };

export async function generateStaticParams() {
  return (await getVolumes()).map((v) => ({ volume: v.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const v = await getVolume((await params).volume);
  return v ? { title: `Volume ${v.number}: ${v.title}`, description: v.description } : {};
}

export default async function VolumePage({ params }: Props) {
  const volume = await getVolume((await params).volume);
  if (!volume) notFound();
  // Start at the introduction (or chapter 1), skipping any preface or acknowledgements, as ebooks do.
  const first = volume.chapters.find((c) => c.kind !== "front") ?? volume.chapters[0];
  return (
    <>
      <section className="border-b border-line bg-white">
        <Container className="py-12 sm:py-16">
          <Link href="/read/volumes" className="text-sm">
            ← The library
          </Link>
          <div className="mt-8 grid items-start gap-12 md:grid-cols-[minmax(0,280px)_1fr]">
            <div className="mx-auto w-full max-w-[280px]">
              <VolumeCover volume={volume} priority />
            </div>
            <div className="flex flex-col gap-5">
              <Eyebrow>
                Volume {volume.number}
                {volume.period ? ` · ${volume.period}` : ""}
              </Eyebrow>
              <h1 className="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl">{volume.title}</h1>
              {volume.subtitle && <p className="font-display text-2xl text-muted">{volume.subtitle}</p>}
              {volume.description && <p className="max-w-2xl text-lg leading-relaxed text-muted">{volume.description}</p>}
              {volume.chapters.length > 0 && <AccessNote freeInFull={!!volume.freeInFull} capped={volume.chapters.some((c) => isChapterAccess(volume, c, volume.chapters) === "part")} />}
              <div className="flex flex-wrap gap-3">
                {first && <Button href={chapterHref(volume.slug, first.slug)}>Start reading</Button>}
                {volume.bookSlug && (
                  <Button href={`/bookstore/${volume.bookSlug}`} variant="outline-dark">
                    Order the paperback
                  </Button>
                )}
                {volume.bookSlug && (volume.ebookPriceZmw ?? 0) > 0 && (
                  <Button href={`/bookstore/${volume.bookSlug}#ebook`} variant="outline-dark">
                    Buy the ebook
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Container>
      </section>
      <section aria-labelledby="chapters" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="chapters" label="Read online" title="Chapters" />
          <div className="max-w-3xl">
            <ChapterList source={{ type: "volume", slug: volume.slug }} chapters={volume.chapters} href={(slug) => chapterHref(volume.slug, slug)} isFree={(c) => isChapterFree(volume, c, volume.chapters)} isPart={(c) => isChapterAccess(volume, c, volume.chapters) === "part"} />
          </div>
        </Container>
      </section>
      <WeeklyKey />
    </>
  );
}
