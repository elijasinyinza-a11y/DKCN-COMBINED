import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/Button";
import { FormMessage } from "@/components/account/Field";
import { startRenewal } from "@/lib/payments/actions";
import { formatKwacha } from "@/lib/payments/designations";
import { getAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Monthly partnership", robots: { index: false } };

/** Link in the monthly reminder email for mobile money partners. */
export default async function RenewPage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ error?: string }> }) {
  const { token } = await params;
  const { error } = await searchParams;
  const db = getAdminClient();
  const { data: p } =
    db && /^[0-9a-f-]{36}$/i.test(token)
      ? await db.from("partnerships").select("name, amount, designation_label").eq("pay_token", token).eq("status", "active").maybeSingle()
      : { data: null };

  return (
    <>
      <PageHeader eyebrow="Partner" title="This month's partnership gift" />
      <Container className="flex max-w-2xl flex-col gap-6 py-14 text-lg leading-relaxed text-muted">
        {p ? (
          <form action={startRenewal} className="flex flex-col items-start gap-6">
            <input type="hidden" name="token" value={token} />
            <p>
              {p.name ? `Thank you, ${p.name.split(" ")[0]}. ` : ""}Your monthly gift is{" "}
              <strong className="text-text">{formatKwacha(Number(p.amount))}</strong> for {p.designation_label}.
            </p>
            {error && <FormMessage error="We couldn't reach the payment service. Please try again in a moment." />}
            <button type="submit" className="min-h-11 rounded-lg bg-gold px-6 font-semibold text-white hover:bg-gold-deep">
              Give {formatKwacha(Number(p.amount))} now
            </button>
            <p className="text-sm">You&apos;ll pay on Flutterwave&apos;s secure page by mobile money or card.</p>
          </form>
        ) : (
          <>
            <p>This link isn&apos;t active. Your partnership may have been stopped, or the link is incomplete.</p>
            <div>
              <Button href="/partner">Partner with us</Button>
            </div>
          </>
        )}
      </Container>
    </>
  );
}
