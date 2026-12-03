import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { isAdminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Divine Keys Christian Network.",
};

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Contact" title="Contact Us" intro="Get in touch with Divine Keys Christian Network." />
      {isAdminConfigured ? (
        <Container className="py-14">
          <div className="max-w-2xl">
            <ContactForm />
          </div>
        </Container>
      ) : (
        <ComingSoon sprint="Sprint 5">{"The contact form opens once the site's database key is added."}</ComingSoon>
      )}
    </>
  );
}
