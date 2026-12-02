import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Terms"
      />
      <ComingSoon sprint="Before launch">{"The terms of use will be published before launch."}</ComingSoon>
    </>
  );
}
