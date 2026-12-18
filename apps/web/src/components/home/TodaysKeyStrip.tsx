import Link from "next/link";
import { Container } from "@dkcn/ui";
import { formatDate, getTodaysKey, keyHref, todayInZambia } from "@dkcn/content";

/** Slim strip under the opening, so the daily key still shows near the top of the page. */
export async function TodaysKeyStrip() {
  const key = await getTodaysKey();
  if (!key) return null;
  const isToday = key.date === todayInZambia();
  return (
    <section aria-labelledby="todays-key" className="border-b border-line bg-white">
      <Container className="flex flex-col gap-3 py-6 lg:flex-row lg:items-center lg:gap-10">
        <div className="flex shrink-0 items-baseline gap-3 lg:flex-col lg:gap-1">
          <h2 id="todays-key" className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
            {isToday ? "Today's Key" : "Latest Key"}
          </h2>
          <span className="text-sm text-subtle">{formatDate(key.date)}</span>
        </div>
        <blockquote className="min-w-0 flex-1 border-gold-soft font-display text-xl leading-snug text-text lg:border-l-2 lg:pl-8 lg:text-2xl">
          &ldquo;{key.key}&rdquo;
        </blockquote>
        <Link href={keyHref(key.date)} className="shrink-0 self-start border-b-2 border-gold pb-1 text-[13px] font-bold uppercase tracking-[0.12em] text-ink hover:text-gold lg:self-center">
          Unlock today&apos;s key →
        </Link>
      </Container>
    </section>
  );
}
