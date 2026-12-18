import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { getBundles } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { BookstoreNav } from "@/components/cms/BookstoreNav";
import { BundleGrid } from "@/components/cms/BundleCard";
import { EmptyState } from "@/components/cms/EmptyState";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Bundles — Bookstore",
  description: "Books from Divine Keys Publishing sold together at one price.",
};

export default async function BundlesPage() {
  const bundles = await getBundles();
  return (
    <>
      <PageHeader eyebrow="Bookstore" title="Bundles" intro="Books from Divine Keys Publishing sold together at one price." />
      <BookstoreNav current="bundles" />
      <Container className="py-14 sm:py-16">{bundles.length ? <BundleGrid bundles={bundles} /> : <EmptyState>Bundles will appear here.</EmptyState>}</Container>
      <WeeklyKey />
    </>
  );
}
