import { Container, Eyebrow } from "@dkcn/ui";
import { getFeaturedBook } from "@dkcn/content";
import { Button } from "@/components/Button";
import { BookCover } from "@/components/cms/BookCover";

export async function FeaturedBook() {
  const book = await getFeaturedBook();
  if (!book) return null;
  return (
    <section aria-labelledby="featured-book" className="bg-sand">
      <Container className="flex flex-wrap items-center gap-14 py-20">
        <div className="w-full max-w-[300px]">
          <BookCover book={book} />
        </div>
        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
          <Eyebrow>From Divine Keys Publishing</Eyebrow>
          <h2 id="featured-book" className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
            {book.title}
          </h2>
          <p className="max-w-xl text-[17px] leading-relaxed text-[#4a433a]">
            {book.description ?? "Order your copy from the bookstore."}
          </p>
          <div className="flex flex-wrap gap-3.5">
            <Button href={`/bookstore/${book.slug}`} variant="dark">
              View this book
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
