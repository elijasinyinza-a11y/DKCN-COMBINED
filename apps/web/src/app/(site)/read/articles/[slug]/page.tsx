import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Eyebrow } from "@dkcn/ui";
import { formatDate, getArticle, imageUrl, site } from "@dkcn/content";
import { JsonLd, siteUrl } from "@/components/JsonLd";
import { Media } from "@/components/cms/Media";
import { RichText } from "@/components/cms/RichText";

type Props = { params: Promise<{ slug: string }> };

/** Pages are rendered on first visit, then cached and refreshed by revalidation. */
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return {};
  const img = imageUrl(a.image, 1200, 630);
  return {
    title: a.title,
    description: a.excerpt,
    openGraph: { type: "article", title: a.title, description: a.excerpt, publishedTime: a.date, ...(img ? { images: [{ url: img, width: 1200, height: 630 }] } : {}) },
  };
}

export default async function ArticlePage({ params }: Props) {
  const article = await getArticle((await params).slug);
  if (!article) notFound();
  return (
    <Container className="py-10 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: article.title,
          description: article.excerpt,
          datePublished: article.date,
          image: imageUrl(article.image, 1200, 630) ?? undefined,
          url: `${siteUrl}/read/articles/${article.slug}`,
          publisher: { "@type": "Organization", name: site.name, url: siteUrl },
        }}
      />
      <Link href="/read/articles" className="text-sm">
        ← Articles
      </Link>
      <article className="mt-8 flex max-w-4xl flex-col gap-6">
        <Eyebrow>{formatDate(article.date)}</Eyebrow>
        <h1 className="max-w-4xl font-display text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">{article.title}</h1>
        {article.image?.asset && <Media image={article.image} width={1200} priority />}
        <RichText value={article.body} />
      </article>
    </Container>
  );
}
