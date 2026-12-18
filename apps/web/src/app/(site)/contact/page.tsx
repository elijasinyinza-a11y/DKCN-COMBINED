import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { activeSocials, getSiteSettings, whatsappChatHref } from "@dkcn/content";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/forms/ContactForm";
import { SocialLinks, WhatsAppButton } from "@/components/SocialLinks";
import { isAdminConfigured } from "@/lib/supabase/admin";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Divine Keys Christian Network.",
};

export default async function Page() {
  const settings = await getSiteSettings();
  const chat = whatsappChatHref(settings.whatsappNumber, "Hello DKCN, ");
  const hasSocials = activeSocials(settings).length > 0;
  const aside =
    chat || hasSocials ? (
      <aside aria-labelledby="other-ways" className="flex flex-col gap-5 rounded-sm border-t-2 border-gold-soft bg-white p-7">
        <h2 id="other-ways" className="font-display text-2xl font-semibold">
          Other ways to reach us.
        </h2>
        {chat && (
          <div className="flex flex-col items-start gap-2">
            <p className="text-[15px] leading-relaxed text-muted">Message the DKCN team directly on WhatsApp.</p>
            <WhatsAppButton href={chat} />
          </div>
        )}
        {hasSocials && (
          <div className="flex flex-col gap-3">
            <p className="text-[15px] leading-relaxed text-muted">Follow DKCN</p>
            <SocialLinks settings={settings} label="Follow DKCN" />
          </div>
        )}
      </aside>
    ) : null;

  return (
    <>
      <PageHeader eyebrow="Contact" title="Contact us" intro="Get in touch with Divine Keys Christian Network." />
      {isAdminConfigured ? (
        <Container className="grid items-start gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="max-w-2xl">
            <ContactForm />
          </div>
          {aside}
        </Container>
      ) : (
        <>
          <ComingSoon>{aside ? "The contact form opens here soon. Until then, you can reach us in the other ways below." : "The contact form opens here soon."}</ComingSoon>
          {aside && <Container className="pb-14">{aside}</Container>}
        </>
      )}
      <WeeklyKey />
    </>
  );
}
