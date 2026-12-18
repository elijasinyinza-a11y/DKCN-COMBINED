import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { PageHeader } from "@/components/PageHeader";
import { OfflineList } from "@/components/pwa/OfflineList";

export const metadata: Metadata = {
  title: "You're offline",
  robots: { index: false },
};

export const dynamic = "force-static";

export default function OfflinePage() {
  return (
    <>
      <PageHeader
        eyebrow="No connection"
        title="You're offline"
        intro="This page isn't saved on your device. You can still read the keys, chapters and articles you've already opened."
      />
      <Container className="max-w-[880px] py-14">
        <h2 className="mb-4 font-display text-3xl font-semibold">Available offline.</h2>
        <OfflineList />
      </Container>
    </>
  );
}
