import type { Metadata } from "next";
import { CmsPageView } from "@/components/cms/CmsPageView";

export const metadata: Metadata = { title: "Statement of Faith", description: "What we believe." };

export default function Page() {
  return <CmsPageView slug="statement-of-faith" eyebrow="About" fallbackTitle="Statement of Faith" fallbackIntro="What we believe." />;
}
