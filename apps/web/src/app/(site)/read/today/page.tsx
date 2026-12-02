import type { Metadata } from "next";
import { getAdjacentKeys, getTodaysKey } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/cms/EmptyState";
import { KeyView } from "@/components/dkse/KeyView";
import { Container } from "@dkcn/ui";

export const metadata: Metadata = {
  title: "Today's Key",
  description: "Your key for today from Divine Keys for Spiritual Exploits.",
};

export default async function TodaysKeyPage() {
  const dailyKey = await getTodaysKey();
  if (!dailyKey) {
    return (
      <>
        <PageHeader eyebrow="Divine Keys for Spiritual Exploits" title="Today's Key" />
        <Container className="py-14">
          <EmptyState>The first daily key will appear here.</EmptyState>
        </Container>
      </>
    );
  }
  const { prev, next } = await getAdjacentKeys(dailyKey.date);
  return <KeyView dailyKey={dailyKey} prev={prev} next={next} />;
}
