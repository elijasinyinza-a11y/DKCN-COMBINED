import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Articles",
  description: "Teaching and reflections from the Divine Keys team.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Read"
        title="Articles"
        intro="Teaching and reflections from the Divine Keys team."
      />
      <ComingSoon sprint="Sprint 2">{"Articles are published from the CMS."}</ComingSoon>
    </>
  );
}
