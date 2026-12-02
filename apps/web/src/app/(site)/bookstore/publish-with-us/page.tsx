import type { Metadata } from "next";
import { CmsPageView } from "@/components/cms/CmsPageView";

export const metadata: Metadata = { title: "Publish With Us", description: "Publishing and printing services for writers." };

export default function Page() {
  return <CmsPageView slug="publish-with-us" eyebrow="Divine Keys Publishing" fallbackTitle="Publish With Us" fallbackIntro="Publishing and printing services for writers." />;
}
