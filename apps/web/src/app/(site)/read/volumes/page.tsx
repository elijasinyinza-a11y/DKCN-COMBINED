import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { getVolumes } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/cms/EmptyState";
import { VolumeGrid } from "@/components/dkse/VolumeGrid";

export const metadata: Metadata = {
  title: "Volumes",
  description: "The Divine Keys for Spiritual Exploits library.",
};

export default async function VolumesPage() {
  const volumes = await getVolumes();
  return (
    <>
      <PageHeader eyebrow="Divine Keys for Spiritual Exploits" title="The library" intro="Every volume of Divine Keys for Spiritual Exploits, free to read." />
      <Container className="py-14">{volumes.length ? <VolumeGrid volumes={volumes} /> : <EmptyState>Volumes will appear here.</EmptyState>}</Container>
    </>
  );
}
