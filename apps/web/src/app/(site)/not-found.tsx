import { NotFoundMessage } from "@/components/layout/NotFoundMessage";

// A missing story, book, article or other item inside the site. The (site)
// layout already draws the header and footer, so only the message goes here.
export default function NotFound() {
  return <NotFoundMessage />;
}
