import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Bookstore",
  description: "Books from Divine Keys Publishing, in print and digital.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Divine Keys Publishing"
        title="Bookstore"
        intro="Books from Divine Keys Publishing, in print and digital."
      />
      <ComingSoon sprint="Sprint 2">{"Book listings come from the CMS; checkout arrives with giving in Sprint 5."}</ComingSoon>
    </>
  );
}
