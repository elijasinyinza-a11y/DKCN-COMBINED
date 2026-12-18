import type { Metadata } from "next";
import { CmsPageView } from "@/components/cms/CmsPageView";

export const metadata: Metadata = { title: "Privacy Policy", description: "How we collect, use and protect your information." };

export default function Page() {
  return <CmsPageView closing={false} slug="privacy" eyebrow="Legal" fallbackTitle="Privacy Policy" fallbackIntro="How we collect, use and protect your information." />;
}
