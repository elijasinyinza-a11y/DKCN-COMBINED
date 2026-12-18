import { Container, Eyebrow } from "@dkcn/ui";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

/** Email sign-up band, in the style of SEERWIRE's weekly brief. */
export function WeeklyKey() {
  return (
    <section aria-labelledby="weekly" className="bg-sand text-ink">
      <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col items-start gap-4">
          <Eyebrow tone="red">By email</Eyebrow>
          <h2 id="weekly" className="font-display text-4xl font-semibold leading-tight sm:text-5xl">Keep the Kingdom in view.</h2>
          <p className="max-w-md text-base leading-relaxed text-muted sm:text-lg">
            New episodes, keys and mission updates by email. DKCN apps for phone and TV are coming soon.
          </p>
        </div>
        <div className="min-w-0 lg:self-end">
          <NewsletterForm labelledBy="weekly" />
        </div>
      </Container>
    </section>
  );
}
