import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import {
  chapterLabel,
  chapterHref,
  formatDate,
  keyHref,
  todayInZambia,
  type DailyKey,
  type DailyKeySummary,
} from "@dkcn/content";
import { RichText } from "@/components/cms/RichText";
import { ShareKey } from "./ShareKey";
import { SaveKeyButton } from "./SaveKeyButton";
import { WeeklyKey } from "@/components/home/WeeklyKey";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** The full reading view of one daily key. */
export function KeyView({ dailyKey, prev, next }: { dailyKey: DailyKey; prev?: DailyKeySummary | null; next?: DailyKeySummary | null }) {
  const isToday = dailyKey.date === todayInZambia();
  return (
    <>
      <section className="bg-ink text-cream">
        <Container className="flex max-w-[880px] flex-col gap-6 py-16 sm:py-20">
          <Eyebrow tone="light">{isToday ? "Today's Key" : "Daily Key"} · {formatDate(dailyKey.date, { weekday: true })}</Eyebrow>
          <h1 className="font-display text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.02em] sm:text-5xl lg:text-6xl">{dailyKey.title}</h1>
          <p className="font-display text-2xl leading-snug text-gold-pale sm:text-3xl">&ldquo;{dailyKey.key}&rdquo;</p>
          <div className="flex flex-wrap items-center gap-2.5">
            {!dailyKey._id.startsWith("p-") && <SaveKeyButton date={dailyKey.date} title={dailyKey.title} />}
            <ShareKey url={`${siteUrl}${keyHref(dailyKey.date)}`} text={`${dailyKey.title} — "${dailyKey.key}"`} tone="dark" />
          </div>
        </Container>
      </section>

      <Container className="flex max-w-[880px] flex-col gap-10 py-16 sm:py-20">
        {(dailyKey.scripture || dailyKey.scriptureText) && (
          <figure className="rounded-sm border-t-2 border-gold-soft bg-white p-7">
            <Eyebrow>Scripture</Eyebrow>
            {dailyKey.scriptureText && (
              <blockquote className="mt-3 whitespace-pre-line font-display text-2xl leading-snug text-text">{dailyKey.scriptureText}</blockquote>
            )}
            {dailyKey.scripture && <figcaption className="mt-3 text-sm font-semibold text-gold-deep">{dailyKey.scripture}</figcaption>}
          </figure>
        )}

        {dailyKey.body?.length ? (
          <section>
            <h2 className="mb-4 font-display text-3xl font-semibold">Reflection.</h2>
            <RichText value={dailyKey.body} />
          </section>
        ) : null}

        {dailyKey.declaration && (
          <section className="rounded-sm bg-sand p-7">
            <Eyebrow>Prayer &amp; declaration</Eyebrow>
            <p className="mt-3 whitespace-pre-line text-[17px] leading-relaxed text-text">{dailyKey.declaration}</p>
          </section>
        )}

        {dailyKey.source && (
          <p className="text-[15px] text-muted">
            From{" "}
            <Link href={`/bookstore/${dailyKey.source.slug}`} className="font-semibold">
              <cite className="not-italic">{dailyKey.source.title}</cite>
            </Link>
            {dailyKey.source.author ? ` by ${dailyKey.source.author}` : ""}
          </p>
        )}

        {dailyKey.chapter && (
          <p className="text-[15px] text-muted">
            From{" "}
            <Link href={chapterHref(dailyKey.chapter.volume.slug, dailyKey.chapter.slug)} className="font-semibold">
              Volume {dailyKey.chapter.volume.number}, {chapterLabel(dailyKey.chapter)}: {dailyKey.chapter.title}
            </Link>
          </p>
        )}

        <nav aria-label="More keys" className="grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
          {prev ? (
            <Link href={keyHref(prev.date)} className="flex flex-col gap-1 rounded-sm border border-line bg-white p-5 text-text hover:border-gold-soft hover:text-text">
              <span className="text-xs text-subtle">← Previous · {formatDate(prev.date)}</span>
              <span className="font-display text-xl font-bold">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={keyHref(next.date)} className="flex flex-col items-end gap-1 rounded-sm border border-line bg-white p-5 text-right text-text hover:border-gold-soft hover:text-text">
              <span className="text-xs text-subtle">Next · {formatDate(next.date)} →</span>
              <span className="font-display text-xl font-bold">{next.title}</span>
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </Container>
      <WeeklyKey />
    </>
  );
}
