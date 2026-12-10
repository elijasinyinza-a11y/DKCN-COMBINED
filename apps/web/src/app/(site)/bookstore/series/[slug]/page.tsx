import { BookSectionPage, sectionMetadata, sectionParams } from "@/components/cms/BookSectionPage";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => sectionParams("series");
export const generateMetadata = async ({ params }: Props) => sectionMetadata("series", (await params).slug);

export default async function Page({ params }: Props) {
  return <BookSectionPage kind="series" slug={(await params).slug} />;
}
