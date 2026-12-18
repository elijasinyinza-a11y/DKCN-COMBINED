import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { formatDate, getTestimonies } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/cms/EmptyState";
import { TestimonyForm } from "@/components/forms/TestimonyForm";
import { isAdminConfigured } from "@/lib/supabase/admin";
import { SectionHead } from "@/components/SectionHead";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Testimonies",
  description: "Stories of what God is doing through DKCN.",
};

export default async function TestimoniesPage() {
  const items = await getTestimonies();
  return (
    <>
      <PageHeader eyebrow="Community" title="Testimonies" intro="Stories of what God is doing through DKCN." />
      <Container className="py-16 sm:py-20">
        {items.length ? (
          <div className="columns-1 gap-6 md:columns-2 lg:columns-3">
            {items.map((t) => (
              <figure key={t._id} className="mb-6 break-inside-avoid border-t border-line py-6">
                <blockquote className="whitespace-pre-line font-display text-2xl leading-snug tracking-tight text-text">&ldquo;{t.text}&rdquo;</blockquote>
                <figcaption className="mt-4 text-sm text-muted">
                  <span className="font-semibold text-text">{t.name}</span>
                  {t.location && <> · {t.location}</>}
                  {t.date && <> · {formatDate(t.date)}</>}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <EmptyState>Testimonies will appear here.</EmptyState>
        )}
      </Container>
      {isAdminConfigured && (
        <section aria-labelledby="share" className="border-t border-line bg-sand py-16 sm:py-20">
          <Container>
            <SectionHead id="share" label="Your story" title="Share your testimony" intro="Tell us what God has done. Our team reads every testimony before it appears on this page." />
            <div className="max-w-2xl">
              <TestimonyForm />
            </div>
          </Container>
        </section>
      )}
      <WeeklyKey />
    </>
  );
}
