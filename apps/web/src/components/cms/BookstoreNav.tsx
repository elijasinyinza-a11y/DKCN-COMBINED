import Link from "next/link";
import { Container } from "@dkcn/ui";
import { bookSections, getBundles, type BookSectionKey } from "@dkcn/content";

/**
 * Bookstore tabs: All books, each series or category, and Bundles when there are any. Shown under the page
 * header on the Bookstore and on every section page, so the shelves are always
 * one tap away (standard shop navigation).
 */
export async function BookstoreNav({ current }: { current: BookSectionKey | "all" | "bundles" }) {
  const hasBundles = (await getBundles()).length > 0;
  const tabs: Array<{ key: string; title: string; href: string }> = [
    { key: "all", title: "All books", href: "/bookstore" },
    ...bookSections,
    ...(hasBundles ? [{ key: "bundles", title: "Bundles", href: "/bookstore/bundles" }] : []),
  ];
  return (
    <div className="border-b border-line bg-white">
      <Container>
        <nav aria-label="Bookstore sections" className="-mb-px flex gap-7 overflow-x-auto">
          {tabs.map((t) => {
            const active = t.key === current;
            return (
              <Link
                key={t.key}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 whitespace-nowrap border-b-2 py-4 text-[13px] font-bold uppercase tracking-[0.1em] no-underline ${
                  active ? "border-gold text-ink hover:text-ink" : "border-transparent text-muted hover:border-line hover:text-ink"
                }`}
              >
                {t.title}
              </Link>
            );
          })}
        </nav>
      </Container>
    </div>
  );
}
