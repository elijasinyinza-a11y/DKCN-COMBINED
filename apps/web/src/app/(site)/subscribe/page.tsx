import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { getSiteSettings } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { SubscribeForm } from "@/components/reading/SubscribeForm";
import { planLengthsText, plansFromSettings } from "@/lib/reading/plans";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isAdminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Subscribe",
  description: "One subscription opens every ebook in the DKCN library online. Pay for 1, 3, 6 or 12 months at a time.",
};

export default async function SubscribePage() {
  const plans = plansFromSettings(await getSiteSettings());
  const open = plans.length > 0 && isPaymentsConfigured && isAdminConfigured;
  return (
    <>
      <PageHeader
        eyebrow="Library subscription"
        title="Read the whole library"
        intro={`One subscription opens every ebook in the library online, on any device. Pay for ${planLengthsText(plans)} at a time.`}
      />
      <Container className="grid gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="h-fit max-w-2xl rounded-sm border border-line bg-white p-6 sm:p-9">
          {plans.length ? (
            <SubscribeForm plans={plans} open={open} />
          ) : (
            <p className="text-lg leading-relaxed text-muted">
              Subscriptions open soon. Until then, you can read the featured book in full, and the introduction and chapter 1 of every other book, free.
            </p>
          )}
        </div>
        <aside className="flex flex-col gap-4 text-[15px] leading-relaxed text-muted">
          <h2 className="font-display text-2xl font-semibold text-text">What&apos;s included.</h2>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>Every volume of Divine Keys for Spiritual Exploits, in full</li>
            <li>The other books in the library as they&apos;re added online</li>
            <li>Your reading place and saved keys on every device</li>
          </ul>
          <h2 className="mt-4 font-display text-2xl font-semibold text-text">Always free.</h2>
          <ul className="flex list-disc flex-col gap-2 pl-5">
            <li>The daily key</li>
            <li>The featured book, in full</li>
            <li>The introduction and chapter 1 of every book</li>
          </ul>
          <p className="mt-4">
            Prefer print? Paperbacks are sold separately in the{" "}
            <Link href="/bookstore" className="font-semibold underline underline-offset-2">
              Bookstore
            </Link>
            .
          </p>
        </aside>
      </Container>
    </>
  );
}
