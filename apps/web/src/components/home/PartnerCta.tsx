import { Container, Eyebrow } from "@dkcn/ui";
import { Button } from "@/components/Button";

export function PartnerCta() {
  return (
    <section aria-labelledby="partner-cta" className="bg-white pb-24">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-10 bg-[#090909] px-8 py-14 text-white sm:px-14">
          <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-4">
            <Eyebrow tone="light">Support the mission</Eyebrow>
            <h2 id="partner-cta" className="font-display text-4xl font-semibold leading-[1.05] sm:text-[52px]">Own the platform with us.</h2>
            <p className="max-w-xl text-[17px] leading-relaxed text-white/70">
              The church is most effective when believers own the platforms. Partner monthly to carry the message of the
              Kingdom further. Every gift directed to missions goes to missions.
            </p>
          </div>
          <div className="flex w-full max-w-[260px] flex-col gap-3">
            <Button href="/partner">Become a Partner</Button>
            <Button href="/partner/give" variant="outline-light">Give once</Button>
            <span className="text-center text-[13px] text-white/55">Mobile money (Airtel, MTN) or card</span>
          </div>
        </div>
      </Container>
    </section>
  );
}
