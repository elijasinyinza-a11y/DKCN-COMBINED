import { Container } from "@dkcn/ui";
import { getPage } from "@dkcn/content";
import { ComingSoon, PageHeader } from "@/components/PageHeader";
import { RichText } from "./RichText";
import { WeeklyKey } from "@/components/home/WeeklyKey";

/** Renders a "page" document from the CMS, or a placeholder until it exists. */
export async function CmsPageView({ slug, eyebrow, fallbackTitle, fallbackIntro, children, closing = true }: {
  slug: string;
  eyebrow: string;
  fallbackTitle: string;
  fallbackIntro?: string;
  children?: React.ReactNode;
  /** The weekly email band before the footer, as on the home page. Off for legal pages. */
  closing?: boolean;
}) {
  const page = await getPage(slug);
  return (
    <>
      <PageHeader eyebrow={eyebrow} title={page?.title ?? fallbackTitle} intro={page?.intro ?? fallbackIntro} />
      {page?.body?.length ? (
        <Container className="py-16 sm:py-20">
          <div className="max-w-3xl">
            <RichText value={page.body} />
          </div>
        </Container>
      ) : (
        // Editors: create a Page in the Studio with this slug to publish it.
        <ComingSoon>This page is being written.</ComingSoon>
      )}
      {children}
      {closing && <WeeklyKey />}
    </>
  );
}
