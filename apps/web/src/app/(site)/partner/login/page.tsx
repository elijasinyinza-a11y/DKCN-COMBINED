import type { Metadata } from "next";
import { ComingSoon, PageHeader } from "@/components/PageHeader";

export const metadata: Metadata = {
  title: "Partner Login",
  description: "Sign in to manage your partnership and giving history.",
};

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Partner"
        title="Partner Login"
        intro="Sign in to manage your partnership and giving history."
      />
      <ComingSoon sprint="Sprint 4">{"Accounts and sign-in arrive in Sprint 4."}</ComingSoon>
    </>
  );
}
