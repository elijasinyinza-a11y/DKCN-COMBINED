import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { missionAreas } from "@dkcn/content";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

type Props = { params: Promise<{ area: string }> };

export function generateStaticParams() {
  return missionAreas.map((m) => ({ area: m.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area } = await params;
  const m = missionAreas.find((x) => x.slug === area);
  return m ? { title: m.title, description: m.text } : {};
}

export default async function MissionAreaPage({ params }: Props) {
  const { area } = await params;
  const m = missionAreas.find((x) => x.slug === area);
  if (!m) notFound();
  return (
    <>
      <PageHeader eyebrow="Divine Keys Global Missions" title={m.title} intro={m.text} />
      <ComingSoon sprint="Sprint 2">Stories, projects and reports for this area come from the CMS.</ComingSoon>
    </>
  );
}
