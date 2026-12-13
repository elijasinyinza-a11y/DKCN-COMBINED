import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { circleTierLabel, isCircleTier, tierHasLibrary } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";
import { formatKwacha } from "@/lib/payments/designations";
import { orderIdFromRef, processOrderTransaction, type OrderRow } from "@/lib/payments/orders";
import { getAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

/**
 * Flutterwave sends new members here with ?status=…&tx_ref=…&transaction_id=….
 * The status in the address is never trusted: the payment is verified with Flutterwave.
 */
export default async function CircleThankYouPage({ searchParams }: { searchParams: Promise<{ status?: string; tx_ref?: string; transaction_id?: string }> }) {
  const { status, tx_ref, transaction_id } = await searchParams;
  let order: OrderRow | null = null;
  if (transaction_id && /^\d+$/.test(transaction_id)) order = await processOrderTransaction(transaction_id);
  const id = orderIdFromRef(tx_ref);
  if (!order && id) {
    const { data } = (await getAdminClient()?.from("orders").select("*").eq("id", id).maybeSingle<OrderRow>()) ?? { data: null };
    order = data;
  }
  if (order && order.product !== "circle_membership" && order.product !== "circle_upgrade") order = null;
  const upgrade = order?.product === "circle_upgrade";
  const tier = isCircleTier(order?.tier) ? order.tier : "general";
  const tierName = circleTierLabel(tier);
  let until: string | null = null;
  if (order?.status === "successful") {
    const { data } = (await getAdminClient()
      ?.from("circle_periods")
      .select("ends_at")
      .eq(upgrade ? "upgrade_order_id" : "order_id", order.id)
      .order("ends_at", { ascending: false })
      .limit(1)
      .maybeSingle()) ?? { data: null };
    if (data?.ends_at) until = new Date(data.ends_at).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });
  }

  const paid = order?.status === "successful";
  const cancelled = !paid && (status === "cancelled" || order?.status === "cancelled");
  const failed = !paid && !cancelled && (status === "failed" || order?.status === "failed");
  const title = paid ? (upgrade ? `Welcome to ${tierName}` : "Welcome to the Circle") : cancelled ? "Payment cancelled" : failed ? "Payment not completed" : "Payment being confirmed";

  return (
    <>
      <PageHeader eyebrow="City Builders' Circle" title={title} />
      <Container className="flex max-w-2xl flex-col gap-6 py-14 text-lg leading-relaxed text-muted">
        {paid && order ? (
          <p>
            We have received your payment of <strong className="text-text">{formatKwacha(Number(order.amount))}</strong>.{" "}
            {upgrade
              ? `You are now a ${tierName} member${until ? ` until ${until}` : ""}: ${
                  tier === "premium" ? "the whole library and the Premium opportunities are open to you." : "the whole library and the members' conference and seminar discounts are open to you."
                }`
              : `Your ${tierName} membership is active${until ? ` until ${until}` : ""}, and ${
                  tierHasLibrary(tier) ? "the DKCN library is open to you for the same time." : "the library books chosen for Associate members are open to you for the same time."
                }`}{" "}
            A receipt is on its way to your email.
          </p>
        ) : cancelled ? (
          <p>No money was taken. You can pay whenever you&apos;re ready.</p>
        ) : failed ? (
          <p>The payment didn&apos;t go through and no money was taken. Please try again, or use a different number or card.</p>
        ) : (
          <p>
            Mobile money payments can take a minute to confirm. Once you approve it on your phone, your membership starts and we&apos;ll email you. You
            don&apos;t need to pay again.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {paid ? <Button href="/city-builders/members">Go to the members&apos; area</Button> : <Button href="/city-builders/join">Back to joining</Button>}
          <Button href="/account" variant="outline-dark">
            My account
          </Button>
        </div>
      </Container>
    </>
  );
}
