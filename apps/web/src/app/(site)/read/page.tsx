import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { formatDate, getPastKeys, getTodaysKey, getVolumes, keyHref, todayInZambia } from "@dkcn/content";
import { Button } from "@/components/Button";
import { VolumeGrid } from "@/components/dkse/VolumeGrid";
import { EmptyState } from "@/components/cms/EmptyState";
import { SectionHead } from "@/components/SectionHead";
import { CtaBand } from "@/components/CtaBand";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Divine Keys for Spiritual Exploits",
  description: "Read the series and unlock your daily key.",
};

export default async function ReadPage() {
  const [todaysKey, volumes, { keys: recent }] = await Promise.all([getTodaysKey(), getVolumes(), getPastKeys(1, 6)]);
  const earlier = recent.filter((k) => k._id !== todaysKey?._id).slice(0, 4);
  const isToday = todaysKey?.date === todayInZambia();
  const todayHref = todaysKey ? keyHref(todaysKey.date) : "/read/volumes";

  return (
    <>
      <section className="bg-ink text-cream">
        <Container className="flex flex-wrap items-center gap-12 py-16 sm:py-20">
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5">
            <Eyebrow tone="light">The prophetic handbook</Eyebrow>
            <h1 className="font-display text-5xl font-semibold leading-[1.05] sm:text-6xl">Divine Keys for Spiritual Exploits</h1>
            <p className="max-w-xl text-lg leading-relaxed text-cream-muted">
              Read the series and unlock a new key every day. The daily key, and the introduction and chapter 1 of every volume, are free; a library subscription opens the rest. A new volume twice a year.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href={todayHref}>Unlock today&apos;s key</Button>
              <Button href="/read/volumes" variant="outline-light">
                Browse the library
              </Button>
            </div>
          </div>
          {todaysKey && (
            <Link
              href={todayHref}
              className="flex min-w-0 flex-[1_1_360px] flex-col gap-4 rounded-sm border border-ink-line bg-ink-soft p-8 text-cream hover:border-gold hover:text-cream"
            >
              <Eyebrow tone="light">
                {isToday ? "Today's key" : "Latest key"} · {formatDate(todaysKey.date)}
              </Eyebrow>
              <span className="font-display text-3xl font-bold leading-tight">{todaysKey.title}</span>
              <span className="font-display text-xl leading-snug text-gold-pale">&ldquo;{todaysKey.key}&rdquo;</span>
              <span className="text-sm font-semibold text-red-ondark">Read the full key →</span>
            </Link>
          )}
        </Container>
      </section>

      <section aria-labelledby="library" className="py-16 sm:py-20">
        <Container>
          <SectionHead id="library" label="Divine Keys for Spiritual Exploits" title="The library." link={{ href: "/read/volumes", text: "All volumes" }} />
          {volumes.length ? <VolumeGrid volumes={volumes.slice(0, 8)} /> : <EmptyState>Volumes will appear here.</EmptyState>}
        </Container>
      </section>

      {earlier.length > 0 && (
        <section aria-labelledby="recent-keys" className="border-t border-line bg-white py-16 sm:py-20">
          <Container>
            <SectionHead id="recent-keys" label="Daily keys" title="Recent keys." />
            <ul className="grid border-t border-line sm:grid-cols-2">
              {earlier.map((k) => (
                <li key={k._id} className="border-b border-line sm:[&:nth-child(odd)]:border-r">
                  <Link href={keyHref(k.date)} className="group flex h-full flex-col gap-2 py-6 text-text hover:text-text sm:px-6">
                    <span className="text-xs font-semibold uppercase tracking-[0.15em] text-gold">{formatDate(k.date, { weekday: true })}</span>
                    <span className="font-display text-2xl font-bold group-hover:text-gold">{k.title}</span>
                    <span className="line-clamp-2 font-display text-lg text-muted">&ldquo;{k.key}&rdquo;</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <CtaBand
        id="subscribe-cta"
        label="Library subscription"
        title="Open the whole library."
        text="The daily key and the first chapters of every volume are free. A subscription opens every volume and book on the site."
        actions={
          <>
            <Button href="/subscribe">See subscription plans</Button>
            <Button href="/read/volumes" variant="outline-light">Browse the volumes</Button>
          </>
        }
      />
      <WeeklyKey />
    </>
  );
}
