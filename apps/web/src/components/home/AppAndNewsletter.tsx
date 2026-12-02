import { Container } from "@dkcn/ui";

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
        {/* Sprint 5: wire to /api/newsletter (Resend). */}
        <form className="flex min-w-0 flex-[1_1_400px] flex-col gap-3.5" action="#" aria-labelledby="newsletter">
          <h2 id="newsletter" className="font-display text-[34px] font-bold">
            Stay connected
          </h2>
          <label htmlFor="nl-email" className="text-sm text-muted">
            New episodes, keys and mission updates by email
          </label>
          <div className="flex flex-wrap gap-2.5">
            <input
              id="nl-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              className="min-h-11 min-w-0 flex-[1_1_240px] rounded-lg border border-[#cdbfa3] bg-white px-4 text-[15px]"
            />
            <button type="submit" className="min-h-11 rounded-lg bg-gold px-6 font-semibold text-white hover:bg-gold-deep">
              Subscribe
            </button>
          </div>
        </form>
      </Container>
    </section>
  );
}
