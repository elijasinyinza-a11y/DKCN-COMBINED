import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { formatDate, getPastKeys, getTodaysKey, getVolumes, keyHref, todayInZambia } from "@dkcn/content";
import { Button } from "@/components/Button";
import { VolumeGrid } from "@/components/dkse/VolumeGrid";
import { EmptyState } from "@/components/cms/EmptyState";

export const metadata: Metadata = {
  title: "Divine Keys for Spiritual Exploits",
  description: "Read the series and unlock your daily key. Free to read.",
};

export default async function ReadPage() {
  const [todaysKey, volumes, { keys: recent }] = await Promise.all([getTodaysKey(), getVolumes(), getPastKeys(1, 6)]);
  const earlier = recent.filter((k) => k._id !== todaysKey?._id).slice(0, 4);
  const isToday = todaysKey?.date === todayInZambia();

  return (
    <>
      <section className="bg-ink text-cream">
        <Container className="flex flex-wrap items-center gap-12 py-16 sm:py-20">
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5">
            <Eyebrow tone="light">The prophetic handbook</Eyebrow>
            <h1 className="font-display text-5xl font-semibold leading-[1.05] sm:text-6xl">Divine Keys for Spiritual Exploits</h1>
            <p className="max-w-xl text-lg leading-relaxed text-cream-muted">
              Read the series and unlock a new key every day. Free to read, with a new volume twice a year.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href="/read/today">Unlock today&apos;s key</Button>
              <Button href="/read/volumes" variant="outline-light">
                Browse the library
              </Button>
            </div>
          </div>
          {todaysKey && (
            <Link
              href="/read/today"
              className="flex min-w-0 flex-[1_1_360px] flex-col gap-4 rounded-2xl border border-ink-line bg-ink-soft p-8 text-cream hover:border-gold-soft hover:text-cream"
            >
              <Eyebrow tone="light">
                {isToday ? "Today's key" : "Latest key"} · {formatDate(todaysKey.date)}
              </Eyebrow>
              <span className="font-display text-3xl font-bold leading-tight">{todaysKey.title}</span>
              <span className="font-display text-xl leading-snug text-gold-pale">&ldquo;{todaysKey.key}&rdquo;</span>
              <span className="text-sm font-semibold text-gold-soft">Read the full key →</span>
            </Link>
          )}
        </Container>
      </section>

      <Container className="py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-display text-4xl font-semibold">The library</h2>
          <Link href="/read/volumes" className="text-[15px] font-semibold">
            All volumes →
          </Link>
        </div>
        {volumes.length ? <VolumeGrid volumes={volumes.slice(0, 8)} /> : <EmptyState>Volumes will appear here.</EmptyState>}
      </Container>

      {earlier.length > 0 && (
        <section className="bg-sand">
          <Container className="py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <h2 className="font-display text-4xl font-semibold">Recent keys</h2>
              <Link href="/read/keys" className="text-[15px] font-semibold">
                All past keys →
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {earlier.map((k) => (
                <Link key={k._id} href={keyHref(k.date)} className="flex flex-col gap-2 rounded-2xl border border-line bg-white p-6 text-text hover:border-gold-soft hover:text-text">
                  <span className="text-xs text-subtle">{formatDate(k.date, { weekday: true })}</span>
                  <span className="font-display text-2xl font-bold">{k.title}</span>
                  <span className="line-clamp-2 text-[15px] text-muted">{k.key}</span>
                </Link>
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
