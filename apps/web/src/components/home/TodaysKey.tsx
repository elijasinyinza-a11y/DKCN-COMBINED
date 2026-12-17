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
        className="relative z-10 -mt-12 flex flex-wrap items-center gap-8 rounded-xl border border-black/10 bg-white px-8 py-9 shadow-[0_12px_32px_rgba(0,0,0,0.07)] sm:px-11"
      >
        <div className="flex flex-col gap-1.5">
          <h2 id="todays-key" className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c91f32]">
            {isToday ? "Today's Key" : "Latest Key"}
          </h2>
          <span className="font-display text-3xl font-bold text-[#111]">{formatDate(key.date)}</span>
          <span className="text-[13px] text-black/60">From Divine Keys for Spiritual Exploits</span>
        </div>
        <blockquote className="min-w-0 flex-[1_1_400px] font-display text-2xl leading-snug text-[#2b2620]">&ldquo;{key.key}&rdquo;</blockquote>
        <Button href={keyHref(key.date)} variant="dark">
          Read the full key →
        </Button>
      </section>
    </Container>
  );
}
