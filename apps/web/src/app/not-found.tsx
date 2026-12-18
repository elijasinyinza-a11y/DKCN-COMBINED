import { SiteChrome } from "@/components/layout/SiteChrome";
import { NotFoundMessage } from "@/components/layout/NotFoundMessage";

// Addresses that match no page at all. These sit outside the (site) layout,
// so this page adds the header and footer itself.
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundMessage />
    </SiteChrome>
  );
}
