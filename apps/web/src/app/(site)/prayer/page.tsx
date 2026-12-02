import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Prayer Request",
  description: "Share a prayer request with our team.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Prayer"
        title="Prayer Request"
        intro="Share a prayer request with our team."
      />
      <ComingSoon sprint="Sprint 5">{"The prayer request form is connected in Sprint 5."}</ComingSoon>
    </>
  );
}
