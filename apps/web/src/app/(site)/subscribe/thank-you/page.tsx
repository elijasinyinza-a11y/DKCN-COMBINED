import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";
import { formatKwacha } from "@/lib/payments/designations";
import { orderIdFromRef, processOrderTransaction, type OrderRow } from "@/lib/payments/orders";
import { getAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

/**
 * Flutterwave sends subscribers here with ?status=…&tx_ref=…&transaction_id=….
 * The status in the address is never trusted: the payment is verified with Flutterwave.
 */
export default async function SubscribeThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; tx_ref?: string; transaction_id?: string }>;
}) {
  const { status, tx_ref, transaction_id } = await searchParams;
  let order: OrderRow | null = null;
  if (transaction_id && /^\d+$/.test(transaction_id)) order = await processOrderTransaction(transaction_id);
  const id = orderIdFromRef(tx_ref);
  if (!order && id) {
    const { data } = (await getAdminClient()?.from("orders").select("*").eq("id", id).maybeSingle<OrderRow>()) ?? { data: null };
    order = data;
  }
  let until: string | null = null;
  if (order?.status === "successful") {
    const { data } = (await getAdminClient()?.from("reading_access").select("ends_at").eq("order_id", order.id).maybeSingle()) ?? { data: null };
    if (data?.ends_at) until = new Date(data.ends_at).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lusaka" });
  }

  const paid = order?.status === "successful";
  const cancelled = !paid && (status === "cancelled" || order?.status === "cancelled");
  const failed = !paid && !cancelled && (status === "failed" || order?.status === "failed");
  const title = paid ? "Welcome to the library" : cancelled ? "Payment cancelled" : failed ? "Payment not completed" : "Payment being confirmed";

  return (
    <>
      <PageHeader eyebrow="Library subscription" title={title} />
      <Container className="flex max-w-2xl flex-col gap-6 py-14 text-lg leading-relaxed text-muted">
        {paid && order ? (
          <p>
            We have received your payment of <strong className="text-text">{formatKwacha(Number(order.amount))}</strong>. Every ebook in the library is
            open to you{until ? ` until ${until}` : ""}. A receipt is on its way to your email.
          </p>
        ) : cancelled ? (
          <p>No money was taken. You can subscribe whenever you&apos;re ready.</p>
        ) : failed ? (
          <p>The payment didn&apos;t go through and no money was taken. Please try again, or use a different number or card.</p>
        ) : (
          <p>
            Mobile money payments can take a minute to confirm. Once you approve it on your phone, your subscription starts and we&apos;ll email you.
            You don&apos;t need to pay again.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {paid ? <Button href="/read/volumes">Start reading</Button> : <Button href="/subscribe">Back to plans</Button>}
          <Button href="/account" variant="outline-dark">
            My account
          </Button>
        </div>
      </Container>
    </>
  );
}
