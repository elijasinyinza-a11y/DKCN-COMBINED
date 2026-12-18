import { Container, Eyebrow } from "@dkcn/ui";
import { Button } from "@/components/Button";

/** One full-width ink band for partnership and giving. */
export function PartnerBand() {
  return (
    <section aria-labelledby="partner-cta" className="border-t-4 border-gold-soft bg-ink text-white">
      <Container className="flex flex-wrap items-center justify-between gap-10 py-16 sm:py-20">
        <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-4">
          <Eyebrow tone="ondark">Partner with us</Eyebrow>
          <h2 id="partner-cta" className="font-display text-4xl font-semibold leading-[1.05] sm:text-[52px]">Own the platform with us.</h2>
          <p className="max-w-xl text-[17px] leading-relaxed text-cream-muted">
            The church is most effective when believers own the platforms. Partner monthly to carry the message of the Kingdom further. Every gift directed to missions goes to missions.
          </p>
        </div>
        <div className="flex w-full max-w-[280px] flex-col gap-3">
          <Button href="/partner/give">Give now</Button>
          <Button href="/partner" variant="outline-light">Partner monthly</Button>
          <span className="text-center text-[13px] text-cream-muted">Mobile money (Airtel, MTN) or card</span>
        </div>
      </Container>
    </section>
  );
}
