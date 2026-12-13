import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getCircleSettings } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";
import { RichText } from "@/components/cms/RichText";
import { BookGrid } from "@/components/cms/BookCard";
import { circlePlans } from "@/lib/circle/plans";
import { formatKwacha } from "@/lib/payments/designations";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isAdminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "City Builders' Circle",
  description: "A DKCN membership that trains entrepreneurs and strengthens networking: training, monthly meetings, a member directory and the DKCN library.",
};

const DEFAULT_INTRO = "A membership of Divine Keys Christian Network that trains entrepreneurs and strengthens networking between them.";
const DEFAULT_WHO = "Entrepreneurs, and people starting or growing a business. Anyone can apply: the team reviews each application.";

const benefits = [
  { title: "Training", text: "Short video lessons grouped into tracks, from starting a business to growing and leading one." },
  { title: "Monthly meeting", text: "A live members' session every month, with the recordings kept for you to watch later." },
  { title: "Member directory", text: "Find other members by business, sector and town, and message them on WhatsApp. Seen by members only." },
  { title: "Members' WhatsApp community", text: "Stay in touch with other members between meetings." },
  { title: "The DKCN library", text: "Membership includes the library subscription: every ebook online, for as long as you're a member." },
];

const steps = [
  { title: "Apply", text: "Sign in with your DKCN account and tell us about your business." },
  { title: "Approval", text: "The team reviews your application and lets you know by email." },
  { title: "Pay and join", text: "Once approved, pay for your membership by mobile money or card and the members' area opens." },
];

export default async function CityBuildersPage() {
  const settings = await getCircleSettings();
  const plans = circlePlans(settings.prices);
  const paymentsOpen = plans.length > 0 && isPaymentsConfigured && isAdminConfigured;
  const reading = settings.setReading ?? [];

  return (
    <>
      <PageHeader eyebrow="Divine Keys Christian Network" title="City Builders' Circle" intro={settings.intro || DEFAULT_INTRO} />

      <Container className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-10">
          <section aria-labelledby="who" className="flex flex-col gap-3">
            <h2 id="who" className="font-display text-3xl font-semibold">
              Who it is for
            </h2>
            <p className="max-w-2xl whitespace-pre-line text-lg leading-relaxed text-muted">{settings.whoFor || DEFAULT_WHO}</p>
          </section>

          <section aria-labelledby="what" className="flex flex-col gap-5">
            <h2 id="what" className="font-display text-3xl font-semibold">
              What members get
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {benefits.map((b) => (
                <li key={b.title} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-white p-6">
                  <span className="font-display text-2xl font-bold text-text">{b.title}</span>
                  <span className="text-[15px] leading-relaxed text-muted">{b.text}</span>
                </li>
              ))}
            </ul>
          </section>

          {settings.about?.length ? (
            <section aria-label="More about the Circle" className="max-w-2xl">
              <RichText value={settings.about} />
            </section>
          ) : null}

          <section aria-labelledby="how" className="flex flex-col gap-5">
            <h2 id="how" className="font-display text-3xl font-semibold">
              How to join
            </h2>
            <ol className="grid gap-4 sm:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="flex flex-col gap-1.5 rounded-2xl border border-line bg-white p-6">
                  <span className="text-sm font-semibold text-gold-deep">Step {i + 1}</span>
                  <span className="font-display text-2xl font-bold text-text">{s.title}</span>
                  <span className="text-[15px] leading-relaxed text-muted">{s.text}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside aria-labelledby="join" className="flex h-fit flex-col gap-5 rounded-2xl bg-ink p-7 text-cream lg:sticky lg:top-28">
          <Eyebrow tone="light">Membership</Eyebrow>
          <h2 id="join" className="font-display text-3xl font-semibold">
            Join the Circle
          </h2>
          {plans.length ? (
            <ul className="flex flex-col gap-2">
              {plans.map((p) => (
                <li key={p.key} className="flex items-baseline justify-between gap-3 border-b border-ink-line pb-2">
                  <span className="text-cream-muted">{p.months === 1 ? "Monthly" : "Yearly"}</span>
                  <span className="font-display text-2xl font-bold">{formatKwacha(p.price)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-cream-muted">Membership prices will be announced soon.</p>
          )}
          <p className="text-sm leading-relaxed text-cream-muted">
            {paymentsOpen
              ? "Apply first. Once the team approves you, you pay by mobile money (Airtel, MTN, Zamtel) or card. Nothing renews automatically."
              : "Applications are open. Online payment opens soon: we'll let approved members know when they can pay."}
          </p>
          <Button href="/city-builders/join">Apply to join</Button>
          <Link href="/city-builders/members" className="text-center text-sm font-semibold text-gold-pale hover:text-cream">
            Already a member? Members&apos; area →
          </Link>
        </aside>
      </Container>

      {reading.length > 0 && (
        <section aria-labelledby="reading" className="border-t border-line bg-[#f3ead9]">
          <Container className="py-14">
            <Eyebrow>Included with membership</Eyebrow>
            <h2 id="reading" className="mb-6 mt-2 font-display text-4xl font-semibold">
              Set reading
            </h2>
            <BookGrid books={reading} />
          </Container>
        </section>
      )}
    </>
  );
}
