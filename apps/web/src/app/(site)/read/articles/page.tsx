import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@dkcn/ui";
import { formatDate, getArticles } from "@dkcn/content";
import { PageHeader } from "@/components/PageHeader";
import { Media } from "@/components/cms/Media";
import { EmptyState } from "@/components/cms/EmptyState";
import { WeeklyKey } from "@/components/home/WeeklyKey";

export const metadata: Metadata = {
  title: "Articles",
  description: "Teaching and reflections from Divine Keys Christian Network.",
};

export default async function ArticlesPage() {
  const articles = await getArticles();
  return (
    <>
      <PageHeader eyebrow="Read" title="Articles" intro="Teaching and reflections from Divine Keys Christian Network." />
      <Container className="py-16 sm:py-20">
        {articles.length ? (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((a) => (
              <Link key={a._id} href={`/read/articles/${a.slug}`} className="flex flex-col gap-3 text-text hover:text-text">
                <Media image={a.image} label="" />
                <span className="text-xs text-subtle">{formatDate(a.date)}</span>
                <span className="font-display text-2xl font-bold leading-tight">{a.title}</span>
                {a.excerpt && <span className="text-[15px] leading-relaxed text-muted">{a.excerpt}</span>}
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState>Articles will appear here.</EmptyState>
        )}
      </Container>
      <WeeklyKey />
    </>
  );
}
