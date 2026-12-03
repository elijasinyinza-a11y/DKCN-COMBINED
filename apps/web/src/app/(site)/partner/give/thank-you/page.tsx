import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";
import { formatKwacha } from "@/lib/payments/designations";
import { processTransaction, type GiftRow } from "@/lib/payments/record";
import { getAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

/**
 * Flutterwave sends givers here with ?status=…&tx_ref=…&transaction_id=….
 * The status in the address is never trusted: the payment is verified with Flutterwave.
 */
export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; tx_ref?: string; transaction_id?: string }>;
}) {
  const { status, tx_ref, transaction_id } = await searchParams;
  let gift: GiftRow | null = null;
  if (transaction_id && /^\d+$/.test(transaction_id)) gift = await processTransaction(transaction_id);
  if (!gift && tx_ref && /^[0-9a-f-]{36}$/i.test(tx_ref)) {
    const { data } = (await getAdminClient()?.from("gifts").select("*").eq("id", tx_ref).maybeSingle<GiftRow>()) ?? { data: null };
    gift = data;
  }

  const paid = gift?.status === "successful";
  const cancelled = !paid && (status === "cancelled" || gift?.status === "cancelled");
  const failed = !paid && !cancelled && (status === "failed" || gift?.status === "failed");
  const title = paid ? "Thank you for your gift" : cancelled ? "Payment cancelled" : failed ? "Payment not completed" : "Payment being confirmed";

  return (
    <>
      <PageHeader eyebrow="Partner" title={title} />
      <Container className="flex max-w-2xl flex-col gap-6 py-14 text-lg leading-relaxed text-muted">
        {paid && gift ? (
          <>
            <p>
              We have received your {gift.kind === "one_time" ? "gift" : "partnership gift"} of{" "}
              <strong className="text-text">{formatKwacha(Number(gift.amount))}</strong> for {gift.designation_label}. A receipt is on its way to your email.
            </p>
            {gift.kind === "monthly_first" && <p>Thank you for partnering with us every month.</p>}
          </>
        ) : cancelled ? (
          <p>No money was taken. You can try again whenever you're ready.</p>
        ) : failed ? (
          <p>The payment didn't go through and no money was taken. Please try again, or use a different number or card.</p>
        ) : (
          <p>
            Mobile money payments can take a minute to confirm. Once approved on your phone, we'll email your receipt. You don&apos;t need to pay
            again.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {paid ? <Button href="/account">View my giving</Button> : <Button href="/partner/give">Try again</Button>}
          <Button href="/" variant="outline-dark">
            Home
          </Button>
        </div>
        <p className="text-sm">
          Questions about a payment? <Link href="/contact">Contact us</Link>.
        </p>
      </Container>
    </>
  );
}
