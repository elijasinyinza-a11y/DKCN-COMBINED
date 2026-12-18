import type { Metadata } from "next";
import Link from "next/link";
import { Container, buttonClasses } from "@dkcn/ui";
import { searchKinds, searchSite, type SearchKind, type SearchResult } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/cms/EmptyState";

type Props = { searchParams: Promise<{ q?: string | string[]; type?: string | string[] }> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = one((await searchParams).q).trim();
  // Result pages are for visitors, not search engines.
  return { title: q ? `Search: ${q.slice(0, 60)}` : "Search", robots: { index: false, follow: true } };
}

/** How many of each group the "All" view shows before "See all". */
const PER_GROUP = 5;

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const q = one(params.q).trim().slice(0, 100);
  const requested = one(params.type);
  const kind = searchKinds.find((k) => k.value === requested)?.value as SearchKind | undefined;
  const results = q ? await searchSite(q) : [];
  const counts = new Map<SearchKind, number>();
  for (const r of results) counts.set(r.kind, (counts.get(r.kind) ?? 0) + 1);
  const shown = kind ? results.filter((r) => r.kind === kind) : results;
  const href = (k?: SearchKind) => `/search?${new URLSearchParams(k ? { q, type: k } : { q })}`;
  const chip = (active: boolean) =>
    `rounded-sm border px-4 py-1.5 text-sm font-semibold ${active ? "border-ink bg-ink text-white hover:text-cream" : "border-line bg-white text-text hover:text-text hover:border-gold"}`;

  return (
    <>
      <PageHeader eyebrow="Search" title="Search DKCN" intro="Teachings, daily keys, books, chapters, articles and news." />
      <Container className="flex flex-col gap-10 py-16 sm:py-20">
        <form role="search" action="/search" method="get" className="flex max-w-2xl flex-col gap-3 sm:flex-row">
          <label htmlFor="search-q" className="sr-only">
            Search the site
          </label>
          <input
            id="search-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search for a teaching, book or topic"
            autoComplete="off"
            enterKeyHint="search"
            maxLength={100}
            className="min-h-11 flex-1 rounded-sm border border-field bg-white px-4 text-[15px] text-text focus:border-gold"
          />
          <button type="submit" className={buttonClasses("primary")}>
            Search
          </button>
        </form>

        {q && (
          <>
            <p role="status" className="text-muted">
              {results.length === 0
                ? `No results for “${q}”.`
                : `${results.length} ${results.length === 1 ? "result" : "results"} for “${q}”.`}
            </p>

            {results.length > 0 && (
              <nav aria-label="Result types" className="flex flex-wrap gap-2">
                <Link href={href()} className={chip(!kind)} aria-current={!kind ? "page" : undefined}>
                  All ({results.length})
                </Link>
                {searchKinds
                  .filter((k) => counts.get(k.value))
                  .map((k) => (
                    <Link key={k.value} href={href(k.value)} className={chip(kind === k.value)} aria-current={kind === k.value ? "page" : undefined}>
                      {k.label} ({counts.get(k.value)})
                    </Link>
                  ))}
              </nav>
            )}

            {results.length === 0 ? (
              <EmptyState>
                Try fewer or different words, or browse <Link href="/watch">Watch</Link>, <Link href="/read">Read</Link> and the{" "}
                <Link href="/bookstore">Bookstore</Link>.
              </EmptyState>
            ) : kind ? (
              <ResultList results={shown} />
            ) : (
              searchKinds
                .filter((k) => counts.get(k.value))
                .map((k) => {
                  const group = results.filter((r) => r.kind === k.value);
                  return (
                    <section key={k.value} aria-labelledby={`group-${k.value}`} className="flex flex-col gap-4 border-t-2 border-gold-soft pt-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-3">
                        <h2 id={`group-${k.value}`} className="font-display text-3xl font-semibold">
                          {k.label}.
                        </h2>
                        {group.length > PER_GROUP && (
                          <Link href={href(k.value)} className="text-sm font-semibold">
                            See all {group.length} →
                          </Link>
                        )}
                      </div>
                      <ResultList results={group.slice(0, PER_GROUP)} />
                    </section>
                  );
                })
            )}
          </>
        )}
      </Container>
    </>
  );
}

function ResultList({ results }: { results: SearchResult[] }) {
  return (
    <ul className="grid gap-px border border-line bg-line">
      {results.map((r) => (
        <li key={r.href} className="bg-white">
          <Link href={r.href} className="flex flex-col gap-1.5 p-5 text-text hover:text-text sm:p-6 [&:hover_.result-title]:text-gold">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-subtle">{r.label}</span>
            <span className="result-title font-display text-2xl font-semibold leading-tight transition-colors">{r.title}</span>
            {r.text && <span className="text-[15px] leading-relaxed text-muted">{r.text}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
