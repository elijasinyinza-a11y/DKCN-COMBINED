import { Container } from "@dkcn/ui";
import { getPage } from "@dkcn/content";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { RichText } from "./RichText";

/** Renders a "page" document from the CMS, or a placeholder until it exists. */
export async function CmsPageView({ slug, eyebrow, fallbackTitle, fallbackIntro, children }: {
  slug: string;
  eyebrow: string;
  fallbackTitle: string;
  fallbackIntro?: string;
  children?: React.ReactNode;
}) {
  const page = await getPage(slug);
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={page?.title ?? fallbackTitle} intro={page?.intro ?? fallbackIntro} />
      {page?.body?.length ? (
        <Container className="py-16">
          <RichText value={page.body} />
        </Container>
      ) : (
        // Editors: create a Page in the Studio with this slug to publish it.
        <ComingSoon>This page is being written.</ComingSoon>
      )}
      {children}
    </>
  );
}
