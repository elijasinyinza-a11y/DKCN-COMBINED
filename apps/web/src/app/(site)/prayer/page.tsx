import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { PrayerForm } from "@/components/forms/PrayerForm";
import { isAdminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Prayer Request",
  description: "Share a prayer request with our team.",
};

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Prayer" title="Prayer Request" intro="Share a prayer request with our team." />
      {isAdminConfigured ? (
        <Container className="py-14">
          <div className="max-w-2xl">
            <PrayerForm />
          </div>
        </Container>
      ) : (
        <ComingSoon sprint="Sprint 5">{"The prayer request form opens once the site's database key is added."}</ComingSoon>
      )}
    </>
  );
}
