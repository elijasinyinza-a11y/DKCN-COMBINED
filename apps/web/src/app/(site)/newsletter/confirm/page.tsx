import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { PageHeader } from "@/components/PageHeader";
import { getAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Confirm subscription", robots: { index: false } };

const isUuid = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const token = (await searchParams).token ?? "";
  const db = getAdminClient();
  let ok = false;
  if (db && isUuid(token)) {
    const { data } = await db
      .from("newsletter_subscribers")
      .update({ status: "confirmed", confirmed_at: new Date().toISOString(), unsubscribed_at: null })
      .eq("token", token)
      .select("id");
    ok = Boolean(data?.length);
  }
  return (
    <>
      <PageHeader eyebrow="Newsletter" title={ok ? "You're subscribed" : "Link not recognised"} />
      <Container className="py-14">
        <p className="max-w-2xl text-lg leading-relaxed text-muted">
          {ok
            ? "Thank you for confirming. You'll receive new episodes, daily keys and mission updates by email."
            : "This confirmation link isn't valid any more. You can sign up again from the home page."}
        </p>
        <Link href="/" className="mt-6 inline-block font-semibold">
          Back to the home page →
        </Link>
      </Container>
    </>
  );
}
