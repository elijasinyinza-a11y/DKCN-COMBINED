import { Container, Eyebrow } from "@dkcn/ui";
import { Button } from "@/components/Button";

export function FeaturedBook() {
  return (
    <section aria-labelledby="featured-book" className="bg-sand">
      <Container className="flex flex-wrap items-center gap-14 py-20">
        <div className="flex aspect-[2/3] w-full max-w-[300px] flex-col items-center justify-center gap-3 rounded-md bg-ink p-7 text-center text-gold-soft shadow-[0_18px_40px_rgba(20,17,13,0.25)]">
          <span className="font-display text-3xl font-bold leading-tight">Divine Keys for Spiritual Exploits</span>
          <span className="text-xs tracking-[0.2em]">[EDITION]</span>
        </div>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
          <Eyebrow>From Divine Keys Publishing</Eyebrow>
          <h2 id="featured-book" className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
            The Prophetic Handbook, new edition
          </h2>
          <p className="max-w-xl text-[17px] leading-relaxed text-[#4a433a]">
            Published twice a year in print and digital. Read it online, or order your copy from the bookstore.
          </p>
          <div className="flex flex-wrap gap-3.5">
            <Button href="/bookstore" variant="dark">
              Shop the bookstore
            </Button>
            <Button href="/bookstore/publish-with-us" variant="outline-dark">
              Publish with us
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
