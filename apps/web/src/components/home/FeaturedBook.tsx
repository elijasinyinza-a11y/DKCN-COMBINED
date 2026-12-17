import { Container, Eyebrow } from "@dkcn/ui";
import { getFeaturedBook } from "@dkcn/content";
import { Button } from "@/components/Button";
import { BookCover } from "@/components/cms/BookCover";

export async function FeaturedBook() {
  const book = await getFeaturedBook();
  if (!book) return null;
  return (
    <section aria-labelledby="featured-book" className="bg-[#f4f4f2] text-[#111]">
      <Container className="flex flex-wrap items-center gap-12 py-20 sm:py-24">
        <div className="w-full max-w-[280px]">
          <BookCover book={book} />
        </div>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col items-start gap-5">
          <Eyebrow>Divine Keys Publishing / Featured title</Eyebrow>
          <h2 id="featured-book" className="max-w-2xl font-display text-3xl font-semibold leading-[1.08] sm:text-4xl lg:text-[46px]">
            {book.title}
          </h2>
          <p className="max-w-xl text-base leading-relaxed text-black/65">
            {book.description ?? "Order your copy from the bookstore."}
          </p>
          <div className="flex flex-wrap gap-3.5">
            <Button href={`/bookstore/${book.slug}`} variant="dark">View this book</Button>
            <Button href="/bookstore/publish-with-us" variant="outline-dark">Publish with us</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
