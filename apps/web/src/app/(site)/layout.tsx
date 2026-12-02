import { SiteChrome } from "@/components/layout/SiteChrome";

// Re-fetch CMS content at most once a minute; the Sanity webhook
// (/api/revalidate) refreshes pages immediately after a publish.
export const revalidate = 60;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>;
}
