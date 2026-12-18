import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { isAdminConfigured } from "@/lib/supabase/admin";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Send us a story",
  description: "Send a news tip or story to the DKCN News desk.",
};

export default function SendAStoryPage() {
  return (
    <>
      <PageHeader eyebrow="DKCN News" title="Send us a story" intro="Tell the news desk what is happening in your church, community or district." />
      {isAdminConfigured ? (
        <Container className="grid items-start gap-10 py-16 sm:py-20 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="max-w-2xl">
            <ContactForm subject="Story for DKCN News" />
          </div>
          <aside className="flex flex-col gap-3 rounded-sm border-t-2 border-gold-soft bg-white p-7 text-[15px] leading-relaxed text-muted">
            <h2 className="font-display text-2xl font-semibold text-text">What helps us.</h2>
            <p>What happened, where and when, and who we can speak to.</p>
            <p>Photos or videos only with the consent of the people in them. Please don&apos;t send pictures of children or victims.</p>
            <p>
              We check every tip before it is published, and we protect the people who send them. Read{" "}
              <Link href="/watch/news/standards">our standards</Link>.
            </p>
          </aside>
        </Container>
      ) : (
        <ComingSoon>{"The story form opens here soon."}</ComingSoon>
      )}
      <WeeklyKey />
    </>
  );
}
