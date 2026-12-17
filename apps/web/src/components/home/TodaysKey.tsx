import { Container } from "@dkcn/ui";
import { formatDate, getTodaysKey, keyHref, todayInZambia } from "@dkcn/content";
import { Button } from "@/components/Button";

export async function TodaysKey() {
  const key = await getTodaysKey();
  if (!key) return null;
  const isToday = key.date === todayInZambia();
  return (
    <Container>
      <section
        aria-labelledby="todays-key"
        className="relative z-10 -mt-8 flex flex-wrap items-center gap-5 rounded-xl border border-black/10 bg-white px-5 py-7 shadow-[0_12px_32px_rgba(0,0,0,0.07)] sm:-mt-12 sm:gap-8 sm:px-11 sm:py-9"
      >
        <div className="flex flex-col gap-1.5">
          <h2 id="todays-key" className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c91f32]">
            {isToday ? "Today's Key" : "Latest Key"}
          </h2>
          <span className="font-display text-2xl font-bold text-[#111] sm:text-3xl">{formatDate(key.date)}</span>
          <span className="text-[13px] text-black/60">From Divine Keys for Spiritual Exploits</span>
        </div>
        <blockquote className="min-w-0 flex-[1_1_400px] font-display text-xl leading-snug text-[#2b2620] sm:text-2xl">&ldquo;{key.key}&rdquo;</blockquote>
        <Button href={keyHref(key.date)} variant="dark" className="w-full justify-center sm:w-auto">
          Read the full key →
        </Button>
      </section>
    </Container>
  );
}
