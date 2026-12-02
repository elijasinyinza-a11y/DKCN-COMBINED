import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { formatDate, getPastKeys, keyHref } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState } from "@/components/cms/EmptyState";

export const metadata: Metadata = {
  title: "Past Keys",
  description: "Every daily key from Divine Keys for Spiritual Exploits.",
};

const PER_PAGE = 30;

export default async function PastKeysPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number.parseInt((await searchParams).page ?? "1", 10) || 1);
  const { keys, total } = await getPastKeys(page, PER_PAGE);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  return (
    <>
      <PageHeader eyebrow="Divine Keys for Spiritual Exploits" title="Past Keys" intro="Every daily key, newest first." />
      <Container className="max-w-[880px] py-14">
        {keys.length ? (
          <ol className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white">
            {keys.map((k) => (
              <li key={k._id}>
                <Link href={keyHref(k.date)} className="flex flex-col gap-1.5 p-6 text-text hover:bg-ivory hover:text-text">
                  <span className="text-xs text-subtle">
                    {formatDate(k.date, { weekday: true })}
                    {k.scripture ? ` · ${k.scripture}` : ""}
                  </span>
                  <span className="font-display text-2xl font-bold">{k.title}</span>
                  <span className="line-clamp-2 text-[15px] leading-relaxed text-muted">{k.key}</span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState>Daily keys will be listed here.</EmptyState>
        )}
        {pages > 1 && (
          <nav aria-label="Pages" className="mt-8 flex items-center justify-between text-[15px] font-semibold">
            {page > 1 ? <Link href={`/read/keys?page=${page - 1}`}>← Newer</Link> : <span />}
            <span className="font-normal text-subtle">
              Page {page} of {pages}
            </span>
            {page < pages ? <Link href={`/read/keys?page=${page + 1}`}>Older →</Link> : <span />}
          </nav>
        )}
      </Container>
    </>
  );
}
