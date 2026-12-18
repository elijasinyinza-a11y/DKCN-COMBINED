import { Container } from "@dkcn/ui";
import { getBooks } from "@dkcn/content";
import { BookCard } from "@/components/cms/BookCard";
import { SectionHead } from "@/components/SectionHead";

/** "New in the Bookstore." — four titles from Divine Keys Publishing. */
export async function NewBooks() {
  const books = (await getBooks()).slice(0, 4);
  if (!books.length) return null;
  return (
    <section aria-labelledby="new-books" className="py-16 sm:py-20">
      <Container>
        <SectionHead id="new-books" label="Divine Keys Publishing" title="New in the Bookstore." intro="Books in print and as ebooks — many with their first chapters free to read online." link={{ href: "/bookstore", text: "All books" }} />
        <ul className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {books.map((b) => (
            <li key={b._id}>
              <BookCard book={b} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
