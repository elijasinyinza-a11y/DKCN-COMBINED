import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Divine Keys Christian Network.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Contact Us"
        intro="Get in touch with Divine Keys Christian Network."
      />
      <ComingSoon sprint="Sprint 5">{"The contact form is connected in Sprint 5."}</ComingSoon>
    </>
  );
}
