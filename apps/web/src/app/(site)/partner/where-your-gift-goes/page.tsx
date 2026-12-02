import type { Metadata } from "next";
import { CmsPageView } from "@/components/cms/CmsPageView";

export const metadata: Metadata = { title: "Where Your Gift Goes", description: "How partnership and gifts are put to work." };

export default function Page() {
  return <CmsPageView slug="where-your-gift-goes" eyebrow="Partner" fallbackTitle="Where Your Gift Goes" fallbackIntro="How partnership and gifts are put to work." />;
}
