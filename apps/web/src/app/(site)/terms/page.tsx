import type { Metadata } from "next";
import { CmsPageView } from "@/components/cms/CmsPageView";

export const metadata: Metadata = { title: "Terms", description: "The terms for using this website." };

export default function Page() {
  return <CmsPageView closing={false} slug="terms" eyebrow="Legal" fallbackTitle="Terms" fallbackIntro="The terms for using this website." />;
}
