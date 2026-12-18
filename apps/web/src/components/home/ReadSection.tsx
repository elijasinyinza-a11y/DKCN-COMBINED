import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getVolumes, volumeHref } from "@dkcn/content";
import { Button } from "@/components/Button";
import { VolumeCover } from "@/components/dkse/VolumeCover";
import { SectionHead } from "@/components/SectionHead";

/** "Read." — the DKSE library and the subscription that opens it. */
export async function ReadSection() {
  const volumes = (await getVolumes()).filter((v) => v.chapterCount).slice(-3).reverse();
  return (
    <section aria-labelledby="read" className="bg-sand py-16 sm:py-20">
      <Container>
        <SectionHead id="read" label="Read" title="Divine Keys for Spiritual Exploits." link={{ href: "/read/volumes", text: "All volumes" }} />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-14">
          <div className="flex flex-col items-start gap-5">
            <p className="font-display text-2xl leading-snug text-text">The prophetic handbook — a new key every day and a new volume twice a year.</p>
            <p className="leading-relaxed text-muted">
              The daily key and the introduction and chapter 1 of every volume are free. A library subscription opens every volume and book on the site.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href="/subscribe">Library subscription</Button>
              <Button href="/read" variant="outline-dark">Start reading</Button>
            </div>
          </div>
          {volumes.length > 0 && (
            <ul className="grid grid-cols-3 gap-4 sm:gap-6">
              {volumes.map((v) => (
                <li key={v._id}>
                  <Link href={volumeHref(v)} className="flex flex-col gap-2 text-text hover:text-text">
                    <VolumeCover volume={v} />
                    <span className="mt-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold">Volume {v.number}</span>
                    <span className="font-display text-lg font-bold leading-tight sm:text-xl">{v.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </section>
  );
}
