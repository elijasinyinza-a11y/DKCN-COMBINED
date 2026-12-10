import { BookSectionPage, sectionMetadata, sectionParams } from "@/components/cms/BookSectionPage";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => sectionParams("category");
export const generateMetadata = async ({ params }: Props) => sectionMetadata("category", (await params).slug);

export default async function Page({ params }: Props) {
  return <BookSectionPage kind="category" slug={(await params).slug} />;
}
