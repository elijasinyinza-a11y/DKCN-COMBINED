import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow } from "@dkcn/ui";
import { getCircleSettings } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { Button } from "@/components/Button";
import { RichText } from "@/components/cms/RichText";
import { BookGrid } from "@/components/cms/BookCard";
import { circlePlans } from "@/lib/circle/plans";
import { circleBenefits } from "@/lib/circle/benefits";
import { formatKwacha } from "@/lib/payments/designations";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isAdminConfigured } from "@/lib/supabase/admin";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "City Builders' Circle",
  description:
    "A DKCN membership that trains entrepreneurs and strengthens networking. Associate: selected library books, monthly online meetings, recorded training and the member directory. General: the whole library and conference and seminar discounts. Premium: investment, financing, tenders and contracts, partnerships and mentoring.",
};

const DEFAULT_INTRO = "A membership of Divine Keys Christian Network that trains entrepreneurs and strengthens networking between them.";
const DEFAULT_WHO = "Entrepreneurs, and people starting or growing a business. Anyone can apply: the team reviews each application.";

const steps = [
  { title: "Apply", text: "Sign in with your DKCN account, choose Associate, General or Premium, and tell us about your business." },
  { title: "Approval", text: "The team reviews your application and lets you know by email." },
  { title: "Pay and join", text: "Once approved, pay for the year by mobile money or card and the members' area opens." },
];

export default async function CityBuildersPage() {
  const settings = await getCircleSettings();
  const plans = circlePlans(settings.prices);
  const paymentsOpen = plans.length > 0 && isPaymentsConfigured && isAdminConfigured;
  const reading = settings.setReading ?? [];
  const benefits = circleBenefits(settings);
  const associateBooks = settings.associateBooks ?? [];
  const price = (tier: "associate" | "general" | "premium") => plans.find((p) => p.tier === tier)?.price;

  return (
    <>
      <PageHeader eyebrow="Divine Keys Christian Network" title="City Builders' Circle" intro={settings.intro || DEFAULT_INTRO} />

      <Container className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-10">
          <section aria-labelledby="who" className="flex flex-col gap-3">
            <SectionHead id="who" label="The Circle" title="Who it is for." className="mb-2" />
            <p className="max-w-2xl whitespace-pre-line text-lg leading-relaxed text-muted">{settings.whoFor || DEFAULT_WHO}</p>
          </section>

          <section aria-labelledby="what" className="flex flex-col gap-5">
            <SectionHead id="what" label="Membership" title="Membership categories." className="mb-2" />
            <div className="grid gap-4 md:grid-cols-3">
              {(
                [
                  { tier: "associate", title: "Associate membership", intro: "Associates get:", items: benefits.associate },
                  { tier: "general", title: "General membership", intro: "Members get:", items: benefits.general },
                  { tier: "premium", title: "Premium membership", intro: "Everything in General membership, plus:", items: benefits.premium },
                ] as const
              ).map((c) => {
                const p = price(c.tier);
                return (
                  <section
                    key={c.tier}
                    aria-labelledby={`tier-${c.tier}`}
                    className={`flex flex-col gap-4 border-t-2 bg-white px-6 py-6 ${c.tier === "premium" ? "border-gold-soft" : "border-line"}`}
                  >
                    <div className="flex flex-col gap-1">
                      <h3 id={`tier-${c.tier}`} className="font-display text-2xl font-semibold tracking-tight text-text">
                        {c.title}
                      </h3>
                      {p ? (
                        <p className="font-display text-3xl font-bold text-text">
                          {formatKwacha(p)}
                          <span className="font-sans text-sm font-normal text-muted"> a year</span>
                        </p>
                      ) : (
                        <p className="text-[15px] text-muted">Price to be announced</p>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-text">{c.intro}</p>
                    <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-relaxed text-muted">
                      {c.items.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                    {c.tier === "associate" && associateBooks.length > 0 && (
                      <p className="mt-auto text-sm leading-relaxed text-muted">
                        <span className="font-semibold text-text">Library books included: </span>
                        {associateBooks.map((b) => b.title).join(", ")}
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
            <p className="text-sm text-muted">
              You can move up during the year by paying the difference (Associate to General or Premium, General to Premium); your end date stays the same.
            </p>
          </section>

          {settings.about?.length ? (
            <section aria-label="More about the Circle" className="max-w-2xl">
              <RichText value={settings.about} />
            </section>
          ) : null}

          <section aria-labelledby="how" className="flex flex-col gap-5">
            <SectionHead id="how" label="Joining" title="How to join." className="mb-2" />
            <ol className="grid gap-4 sm:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.title} className="flex flex-col gap-1.5 rounded-sm border-t-2 border-gold-soft bg-white p-6">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Step {i + 1}</span>
                  <span className="font-display text-2xl font-bold text-text">{s.title}</span>
                  <span className="text-[15px] leading-relaxed text-muted">{s.text}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside aria-labelledby="join" className="flex h-fit flex-col gap-5 rounded-sm border-t-4 border-gold-soft bg-ink p-7 text-white lg:sticky lg:top-28">
          <Eyebrow tone="ondark">Membership</Eyebrow>
          <h2 id="join" className="font-display text-3xl font-semibold">
            Join the Circle.
          </h2>
          {plans.length ? (
            <ul className="flex flex-col gap-2">
              {plans.map((p) => (
                <li key={p.tier} className="flex items-baseline justify-between gap-3 border-b border-ink-line pb-2">
                  <span className="text-cream-muted">{p.label}, per year</span>
                  <span className="font-display text-2xl font-bold">{formatKwacha(p.price)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-cream-muted">Membership prices will be announced soon.</p>
          )}
          <p className="text-sm leading-relaxed text-cream-muted">
            {paymentsOpen
              ? "Apply first and choose your category. Once the team approves you, you pay for the year by mobile money (Airtel, MTN, Zamtel) or card. Nothing renews automatically."
              : "Applications are open. Online payment opens soon: we'll let approved members know when they can pay."}
          </p>
          <Button href="/city-builders/join">Apply to join</Button>
          <Link href="/city-builders/members" className="text-center text-sm font-semibold text-red-ondark hover:text-white">
            Already a member? Members&apos; area →
          </Link>
        </aside>
      </Container>

      {reading.length > 0 && (
        <section aria-labelledby="reading" className="border-t border-line bg-sand">
          <Container className="py-16 sm:py-20">
            <SectionHead id="reading" label="Included with membership" title="Set reading." />
            <BookGrid books={reading} />
          </Container>
        </section>
      )}
      <WeeklyKey />
    </>
  );
}
