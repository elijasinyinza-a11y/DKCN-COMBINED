import { Container, Eyebrow } from "@dkcn/ui";
import { Button } from "@/components/Button";

/** Home page card for City Builders' Circle (owner, 13 Dec 2026). */
export function CityBuildersCard() {
  return (
    <section aria-labelledby="city-builders-card" className="bg-white pb-20 text-ink">
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-8 bg-ink px-8 py-12 text-white sm:px-14 sm:py-14">
          <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-3">
            <Eyebrow tone="ondark">Membership / Community</Eyebrow>
            <h2 id="city-builders-card" className="font-display text-3xl font-semibold leading-tight sm:text-4xl lg:text-[44px]">
              City Builders&apos; Circle
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-white/70">
              Training for entrepreneurs and a network of members. General membership includes the DKCN library, learning materials and discounts on conferences and seminars; Premium adds investment, financing and business opportunities.
            </p>
          </div>
          <div className="flex w-full max-w-[260px] flex-col gap-3">
            <Button href="/city-builders">Find out more</Button>
            <Button href="/city-builders/join" variant="outline-light">Apply to join</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
