import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Container } from "@dkcn/ui";
import { PageHeader } from "@/components/PageHeader";
import { getAdminClient } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };

const isUuid = (s: string) => /^[0-9a-f-]{36}$/i.test(s);

async function unsubscribe(fd: FormData) {
  "use server";
  const token = String(fd.get("token") ?? "");
  const db = getAdminClient();
  if (db && isUuid(token)) {
    await db
      .from("newsletter_subscribers")
      .update({ status: "unsubscribed", unsubscribed_at: new Date().toISOString() })
      .eq("token", token);
  }
  redirect("/newsletter/unsubscribe?done=1");
}

/** Linked from every newsletter email. Asks first, so link scanners can't unsubscribe people. */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string; done?: string }> }) {
  const { token = "", done } = await searchParams;
  return (
    <>
      <PageHeader eyebrow="Newsletter" title={done ? "You've been unsubscribed" : "Unsubscribe"} />
      <Container className="py-14">
        {done ? (
          <p className="max-w-2xl text-lg leading-relaxed text-muted">You won't receive any more newsletter emails from us.</p>
        ) : isUuid(token) ? (
          <form action={unsubscribe} className="flex max-w-2xl flex-col items-start gap-5">
            <input type="hidden" name="token" value={token} />
            <p className="text-lg leading-relaxed text-muted">Stop receiving DKCN newsletter emails?</p>
            <button type="submit" className="min-h-11 rounded-lg bg-gold px-6 font-semibold text-white hover:bg-gold-deep">
              Unsubscribe
            </button>
          </form>
        ) : (
          <p className="max-w-2xl text-lg leading-relaxed text-muted">This link isn&apos;t valid. Please use the link at the bottom of one of our emails.</p>
        )}
        <Link href="/" className="mt-6 inline-block font-semibold">
          Back to the home page →
        </Link>
      </Container>
    </>
  );
}
