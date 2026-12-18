import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Container } from "@dkcn/ui";
import { circleTierLabel, getCircleSettings, tierHasLibrary } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";
import { AccountsComingSoon } from "@/components/account/AuthCard";
import { CircleApplyForm, CirclePayForm, CircleUpgradeForm, type TierOption } from "@/components/circle/CircleForms";
import { getMyCircle } from "@/lib/circle/access";
import { CIRCLE_TIERS, circlePlans, higherTiers, upgradeQuote } from "@/lib/circle/plans";
import { TIER_POINTS } from "@/lib/circle/benefits";
import { isPaymentsConfigured } from "@/lib/payments/flutterwave";
import { isAdminConfigured } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Join City Builders' Circle", robots: { index: false } };

const longDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });

function Card({ children }: { children: React.ReactNode }) {
  return <div className="flex max-w-2xl flex-col gap-5 rounded-sm border border-line bg-white p-6 text-[17px] leading-relaxed text-muted sm:p-9">{children}</div>;
}

/**
 * Apply → team approves → pay (owner, 13 Dec 2026). One page shows the step
 * the signed-in user is at: the form, "application received", the payment
 * plans once approved, or their membership.
 */
export default async function JoinCirclePage() {
  if (!isSupabaseConfigured) return <AccountsComingSoon />;
  const user = await getCurrentUser();
  if (!user) redirect("/account/sign-in?next=/city-builders/join");

  const [{ member, endsAt, tier: currentTier, periodsAhead }, settings] = await Promise.all([getMyCircle(), getCircleSettings()]);
  const plans = circlePlans(settings.prices);
  const open = isPaymentsConfigured && isAdminConfigured;
  const tiers: TierOption[] = CIRCLE_TIERS.map((t) => ({
    tier: t,
    label: circleTierLabel(t),
    price: plans.find((p) => p.tier === t)?.price ?? null,
    points: TIER_POINTS[t],
  }));
  const plan = member ? (plans.find((p) => p.tier === member.tier) ?? null) : null;
  // Move up (owner, 13 Dec 2026): Associate → General or Premium, General → Premium, paying the difference.
  const upgrades = currentTier
    ? higherTiers(currentTier).flatMap((t) => {
        const q = upgradeQuote(settings.prices, periodsAhead, t);
        return q ? [{ target: t, ...q }] : [];
      })
    : [];
  const UPGRADE_ADDS: Record<string, string> = {
    general: "General adds the whole DKCN library and members' discounts on conferences and seminars.",
    premium: "Premium adds investment, financing, tenders and contracts, and partnerships and mentoring opportunities",
  };

  let body: React.ReactNode;
  let title = "Apply to join";
  if (!member || member.status === "declined") {
    const supabase = await createClient();
    const { data: profile } = await supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle();
    body = (
      <Card>
        {member?.status === "declined" && (
          <p role="status" className="rounded-sm bg-red-tint px-4 py-3 text-sm text-gold-deep">
            Your earlier application was not approved{member.decision_note ? `: ${member.decision_note}` : "."} You may apply again below, or{" "}
            <Link href="/contact" className="font-semibold">
              contact us
            </Link>{" "}
            to talk about it.
          </p>
        )}
        <p>Tell us about yourself and your business. The team reviews each application and lets you know by email. You pay only once you&apos;re approved.</p>
        <CircleApplyForm
          tiers={tiers}
          initial={
            member
              ? member
              : { full_name: profile?.full_name ?? "", whatsapp: profile?.phone ?? "" }
          }
        />
      </Card>
    );
  } else if (member.status === "pending") {
    title = "Application received";
    body = (
      <Card>
        <p>
          Thank you, {member.full_name.split(" ")[0]}. We received your application on {longDate(member.applied_at)}. The team will review it and let you know by
          email at <strong className="text-text">{user.email}</strong>.
        </p>
        <p className="text-[15px]">
          Category: <strong className="text-text">{circleTierLabel(member.tier)}</strong> · Business: <strong className="text-text">{member.business_name}</strong> ·{" "}
          {member.sector} · {member.town}
        </p>
        <div>
          <Button href="/city-builders" variant="outline-dark">
            Back to City Builders&apos; Circle
          </Button>
        </div>
      </Card>
    );
  } else if (endsAt) {
    title = "You're a member";
    body = (
      <Card>
        <p>
          Your <strong className="text-text">{circleTierLabel(currentTier ?? "general")}</strong> membership is active until{" "}
          <strong className="text-text">{longDate(endsAt)}</strong>.{" "}
          {tierHasLibrary(currentTier) ? "It includes the DKCN library for the same time." : "It includes the library books chosen for Associate members."}
        </p>
        <div>
          <Button href="/city-builders/members">Go to the members&apos; area</Button>
        </div>
        {upgrades.map((u) => (
          <section key={u.target} aria-labelledby={`up-${u.target}`} className="flex flex-col gap-3">
            <h2 id={`up-${u.target}`} className="mt-4 font-display text-2xl font-semibold text-text">
              Move up to {circleTierLabel(u.target)}.
            </h2>
            <p>
              {UPGRADE_ADDS[u.target]}
              {u.target === "premium" && currentTier === "associate" ? ", as well as everything in General." : u.target === "premium" ? "." : ""}
            </p>
            <CircleUpgradeForm target={u.target} label={circleTierLabel(u.target)} amount={u.amount} years={u.years} endsAt={longDate(endsAt)} open={open} />
          </section>
        ))}
        <h2 className="mt-4 font-display text-2xl font-semibold text-text">Renew early.</h2>
        <CirclePayForm plan={plan} open={open} renew />
      </Card>
    );
  } else {
    title = "You're approved";
    body = (
      <Card>
        <p>
          Welcome, {member.full_name.split(" ")[0]}. You&apos;re approved for <strong className="text-text">{circleTierLabel(member.tier)}</strong> membership.
          Pay for the year to open the members&apos; area and {tierHasLibrary(member.tier) ? "the DKCN library" : "the library books chosen for Associate members"}.
        </p>
        <CirclePayForm plan={plan} open={open} />
        <p className="text-sm">
          To change category, <Link href="/contact">contact us</Link>.
        </p>
      </Card>
    );
  }

  return (
    <>
      <PageHeader eyebrow="City Builders' Circle" title={title} />
      <Container className="py-14">{body}</Container>
    </>
  );
}
