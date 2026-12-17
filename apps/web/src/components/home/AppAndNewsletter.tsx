import { Container, Eyebrow } from "@dkcn/ui";
import { NewsletterForm } from "@/components/forms/NewsletterForm";

export function AppAndNewsletter() {
  return (
    <section className="border-t border-black/10 bg-[#f4f4f2] text-[#111]">
      <Container className="flex flex-wrap gap-12 py-16 sm:py-20">
        <div className="flex min-w-0 flex-[1_1_400px] flex-col items-start gap-4">
          <Eyebrow tone="red">Stay connected</Eyebrow>
          <h2 className="font-display text-3xl font-semibold sm:text-[38px]">Watch on every screen.</h2>
          <p className="max-w-md leading-relaxed text-black/65">DKCN on your phone, smart TV and computer. Apps coming soon.</p>
          <div className="flex flex-wrap gap-3">
            <span className="border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-black/60">App Store · coming soon</span>
            <span className="border border-black/15 bg-white px-5 py-3 text-sm font-semibold text-black/60">Google Play · coming soon</span>
          </div>
        </div>
        <div className="min-w-0 flex-[1_1_400px]">
          <NewsletterForm />
        </div>
      </Container>
    </section>
  );
}
