import type { Metadata } from "next";
import Link from "next/link";
import { Container, Eyebrow, Placeholder } from "@dkcn/ui";
import { Button } from "@/components/Button";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { GiveForm } from "@/components/giving/GiveForm";
import { getDesignations, getGivingAmounts } from "@/lib/payments/designations";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isAdminConfigured } from "@/lib/supabase/admin";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Become a Partner",
  description: "The church is most effective when believers own the platforms. Partner monthly to carry the message further.",
};

/*
 * Partner page laid out as a personal invitation (owner's pick, 18 Dec 2026):
 * letter → ways to give → the form → "Before you give".
 * Words in [brackets] are for the owner to write. Nothing here is invented:
 * the answers describe what the giving form already does.
 */

const ways = [
  {
    title: "Partner monthly",
    text: "Give each month by card, charged automatically, or by mobile money with a monthly one-tap reminder by email.",
    action: { href: "#give", label: "Partner monthly" },
  },
  {
    title: "Give once",
    text: "A single gift by mobile money (Airtel, MTN, Zamtel) or card.",
    action: { href: "/partner/give", label: "Give now" },
  },
  {
    title: "[Other ways to give]",
    text: "[For example bank transfer or giving in person: the details partners need.]",
    action: null,
  },
];

const questions: { q: string; a: string; link?: { href: string; text: string } }[] = [
  {
    q: "How can I pay?",
    a: "By mobile money (Airtel, MTN, Zamtel) or card, on Flutterwave's secure payment page. DKCN never sees your card or PIN.",
  },
  {
    q: "How does monthly giving work?",
    a: "By card, your gift is charged automatically each month. By mobile money, you pay the first gift now and each month we email you a link to give again in one tap.",
  },
  {
    q: "Can I stop a monthly gift?",
    a: "Yes. A monthly card gift can be stopped at any time from your account. A mobile money gift only goes ahead each month when you use the link.",
  },
  {
    q: "Can I choose where my gift goes?",
    a: "Yes. You choose where it goes when you give, and every gift directed to missions goes to missions.",
    link: { href: "/partner/where-your-gift-goes", text: "Where your gift goes" },
  },
  {
    q: "Will I get a receipt?",
    a: "Yes. Your receipt is sent to the email address you give.",
  },
  {
    q: "[Is DKCN a registered organisation?]",
    a: "[Registration details partners may ask for.]",
  },
];

export default async function Page() {
  const open = isAdminConfigured && isPaymentsConfigured;
  const [amounts, designations] = open ? await Promise.all([getGivingAmounts(), getDesignations()]) : [[], []];
  return (
    <>
      <PageHeader
        eyebrow="Partner"
        title="Become a partner"
        intro="The church is most effective when believers own the platforms. Partner monthly to carry the message further."
      />

      <section aria-labelledby="letter" className="bg-white">
        <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <Placeholder label="[Photo of Apostle Elijah Sinyinza]" className="aspect-[4/3] w-full max-w-md lg:aspect-[4/5]" />
          <div className="flex max-w-2xl flex-col items-start gap-5">
            <Eyebrow tone="red">A letter from Apostle Elijah Sinyinza</Eyebrow>
            <h2 id="letter" className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.01em] text-ink sm:text-5xl">
              [Heading for your letter.]
            </h2>
            <div className="flex flex-col gap-4 text-base leading-relaxed text-muted sm:text-lg">
              <p>[Your letter to partners, in your own words: why you are asking, and what partnership makes possible.]</p>
              <p>[A second paragraph, if you want one.]</p>
            </div>
            <blockquote className="border-l-2 border-gold-soft pl-5">
              <p className="font-display text-2xl leading-snug text-text">[Scripture verse.]</p>
              <cite className="mt-2 block text-sm not-italic text-subtle">[Reference] (NKJV)</cite>
            </blockquote>
            <p className="font-display text-2xl font-semibold text-text">Apostle Elijah Sinyinza</p>
            <Button href="#give">Partner monthly</Button>
          </div>
        </Container>
      </section>

      <section aria-labelledby="ways" className="bg-ivory">
        <Container className="py-16 sm:py-20">
          <SectionHead id="ways" label="Give" title="Ways to give" link={{ href: "/partner/where-your-gift-goes", text: "Where your gift goes" }} />
          <ul className="grid gap-6 md:grid-cols-3">
            {ways.map((w) => (
              <li key={w.title} className="flex flex-col items-start gap-3 rounded-sm border-t-2 border-gold-soft bg-white p-7">
                <h3 className="font-display text-2xl font-bold text-text">{w.title}</h3>
                <p className="flex-1 leading-relaxed text-muted">{w.text}</p>
                {w.action && (
                  <Button href={w.action.href} variant="outline-dark" className="mt-2">
                    {w.action.label}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="give" aria-labelledby="monthly" className="scroll-mt-24 bg-white">
        {open ? (
          <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.5fr]">
            <div className="flex flex-col gap-4 leading-relaxed text-muted">
              <h2 id="monthly" className="font-display text-4xl font-semibold tracking-tight text-text">Partner monthly.</h2>
              <p>Choose an amount and where it goes. Give by card automatically each month, or by mobile money with a monthly one-tap reminder.</p>
              <p>
                Already a partner?{" "}
                <Link href="/partner/login" className="font-semibold">
                  Sign in
                </Link>{" "}
                to see your giving.
              </p>
            </div>
            <div className="h-fit rounded-sm border-t-2 border-gold-soft bg-ivory px-6 py-8 sm:px-10 sm:py-10">
              <GiveForm amounts={amounts} designations={designations} initialFrequency="monthly" />
            </div>
          </Container>
        ) : (
          <>
            <h2 id="monthly" className="sr-only">Partner monthly.</h2>
            <ComingSoon>{"Monthly partnership by mobile money (Airtel, MTN, Zamtel) or card opens here soon."}</ComingSoon>
          </>
        )}
      </section>

      <section aria-labelledby="before" className="bg-ivory">
        <Container className="py-16 sm:py-20">
          <SectionHead id="before" label="Questions" title="Before you give" />
          <div className="max-w-3xl divide-y divide-line border-y border-line">
            {questions.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-xl font-bold text-text [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="text-2xl leading-none text-gold transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 max-w-2xl leading-relaxed text-muted">
                  {item.a}
                  {item.link && (
                    <>
                      {" "}
                      <Link href={item.link.href} className="font-semibold">
                        {item.link.text} →
                      </Link>
                    </>
                  )}
                </p>
              </details>
            ))}
          </div>
        </Container>
      </section>
      <WeeklyKey />
    </>
  );
}
