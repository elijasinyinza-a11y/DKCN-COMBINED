import { Container } from "@dkcn/ui";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

export function AppAndNewsletter() {
  return (
    <section className="border-t border-line">
      <Container className="flex flex-wrap gap-12 py-16">
        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-4">
          <h2 className="font-display text-[34px] font-bold">Watch on every screen</h2>
          <p className="leading-relaxed text-muted">DKCN on your phone, smart TV and computer. Apps coming soon.</p>
          <div className="flex flex-wrap gap-3">
            <span className="rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white opacity-80">App Store · soon</span>
            <span className="rounded-lg bg-ink px-5 py-3 text-sm font-semibold text-white opacity-80">Google Play · soon</span>
          </div>
        </div>
        <NewsletterForm />
      </Container>
    </section>
  );
}
