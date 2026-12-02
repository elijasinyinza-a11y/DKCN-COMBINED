import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Publish With Us",
  description: "Publishing and printing services for writers.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Divine Keys Publishing"
        title="Publish With Us"
        intro="Publishing and printing services for writers."
      />
      <ComingSoon sprint="Sprint 2">{"Service details and an enquiry form."}</ComingSoon>
    </>
  );
}
