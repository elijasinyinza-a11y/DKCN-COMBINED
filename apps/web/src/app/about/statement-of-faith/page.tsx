import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Statement of Faith",
  description: "What we believe.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="Statement of Faith"
        intro="What we believe."
      />
      <ComingSoon sprint="Sprint 2">{"The statement of faith is managed in the CMS."}</ComingSoon>
    </>
  );
}
