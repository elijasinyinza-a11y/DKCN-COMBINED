import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";
import { formatKwacha } from "@/lib/payments/designations";
import { orderIdFromRef, processOrderTransaction, type OrderRow } from "@/lib/payments/orders";
import { getAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Thank you", robots: { index: false } };

/**
 * Flutterwave sends ebook buyers here with ?status=…&tx_ref=…&transaction_id=….
 * The status in the address is never trusted: the payment is verified with Flutterwave.
 */
export default async function EbookThankYouPage({ searchParams }: { searchParams: Promise<{ status?: string; tx_ref?: string; transaction_id?: string }> }) {
  const { status, tx_ref, transaction_id } = await searchParams;
  let order: OrderRow | null = null;
  if (transaction_id && /^\d+$/.test(transaction_id)) order = await processOrderTransaction(transaction_id);
  const id = orderIdFromRef(tx_ref);
  if (!order && id) {
    const { data } = (await getAdminClient()?.from("orders").select("*").eq("id", id).maybeSingle<OrderRow>()) ?? { data: null };
    order = data;
  }
  const bundle = order?.product === "ebook_bundle";
  const title = order?.label.replace(/^Ebook( bundle)?:\s*/, "") ?? "your ebook";
  const paid = order?.status === "successful";
  const cancelled = !paid && (status === "cancelled" || order?.status === "cancelled");
  const failed = !paid && !cancelled && (status === "failed" || order?.status === "failed");
  const heading = paid ? (bundle ? "Your ebooks are ready" : "Your ebook is ready") : cancelled ? "Payment cancelled" : failed ? "Payment not completed" : "Payment being confirmed";
  const backHref = order?.book_slug ? (bundle ? `/bookstore/bundles/${order.book_slug}` : `/bookstore/${order.book_slug}#ebook`) : "/bookstore";

  return (
    <>
      <PageHeader eyebrow="Ebook" title={heading} />
      <Container className="flex max-w-2xl flex-col gap-6 py-14 text-lg leading-relaxed text-muted">
        {paid && order ? (
          <p>
            We have received your payment of <strong className="text-text">{formatKwacha(Number(order.amount))}</strong> for <em>{title}</em>.{" "}
            {bundle
              ? "Download each book from your account as an EPUB; they are also open to you in the online reader."
              : "Download it from your account as an EPUB; it is also open to you in the online reader."}{" "}
            A receipt is on its way to your email.
          </p>
        ) : cancelled ? (
          <p>No money was taken. You can buy the ebook whenever you&apos;re ready.</p>
        ) : failed ? (
          <p>The payment didn&apos;t go through and no money was taken. Please try again, or use a different number or card.</p>
        ) : (
          <p>
            Mobile money payments can take a minute to confirm. Once you approve it on your phone, your ebook will appear in your account and
            we&apos;ll email you. You don&apos;t need to pay again.
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {paid ? <Button href="/account#ebooks">{bundle ? "Download your ebooks" : "Download your ebook"}</Button> : <Button href={backHref}>{bundle ? "Back to the bundle" : "Back to the book"}</Button>}
          <Button href="/account" variant="outline-dark">
            My account
          </Button>
        </div>
      </Container>
    </>
  );
}
