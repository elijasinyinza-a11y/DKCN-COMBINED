import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Privacy Policy"
      />
      <ComingSoon sprint="Before launch">{"The privacy policy will be published before launch."}</ComingSoon>
    </>
  );
}
