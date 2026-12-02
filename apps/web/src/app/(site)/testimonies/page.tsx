import type { Metadata } from "next";
import { Container } from "@dkcn/ui";
import { formatDate, getTestimonies } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/cms/EmptyState";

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
              <figure key={t._id} className="mb-6 break-inside-avoid rounded-2xl border border-line bg-white p-7">
                <blockquote className="whitespace-pre-line font-display text-xl leading-snug text-text">&ldquo;{t.text}&rdquo;</blockquote>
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
    </>
  );
}
