import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { formatDate, getTestimonies } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/cms/EmptyState";
import { TestimonyForm } from "@/components/forms/TestimonyForm";
import { isAdminConfigured } from "@/lib/supabase/admin";

export const metadata: Metadata = {
  title: "Testimonies",
  description: "Stories of what God is doing through DKCN.",
};

export default async function TestimoniesPage() {
  const items = await getTestimonies();
  return (
    <>
      <PageHeader eyebrow="Community" title="Testimonies" intro="Stories of what God is doing through DKCN." />
      <Container className="py-14">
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
          <EmptyState>Testimonies will appear here once they are approved in the Studio.</EmptyState>
        )}
      </Container>
      {isAdminConfigured && (
        <section className="border-t border-line bg-[#f5f5f5]>
          <Container className="grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
            <div className="flex flex-col gap-3">
              <h2 id="share" className="font-display text-3xl font-semibold">
                Share your testimony
              </h2>
              <p className="leading-relaxed text-muted">
                Tell us what God has done. Our team reads every testimony before it appears on this page.
              </p>
            </div>
            <TestimonyForm />
          </Container>
        </section>
      )}
    </>
  );
}
