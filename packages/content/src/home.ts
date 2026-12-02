/**
 * Home page content. Placeholder values are in [brackets] and will be
 * replaced by the CMS (Sanity, Sprint 2) and DKSE data (Sprint 3).
 */

export type Tile = { tag: string; title: string; text: string; href: string };

export const destinationTiles: Tile[] = [
  { tag: "Watch", title: "DKCN-TV Live", text: "Live programmes on the broadcast schedule.", href: "/watch/live" },
  { tag: "Watch", title: "Moments of Wisdom", text: "Our weekly teaching programme.", href: "/watch/moments-of-wisdom" },
  { tag: "Read", title: "Divine Keys for Spiritual Exploits", text: "Read the series and unlock your daily key.", href: "/read" },
  { tag: "Shop", title: "Bookstore", text: "Books from Divine Keys Publishing, in print and digital.", href: "/bookstore" },
  { tag: "Serve", title: "Global Missions", text: "Evangelism, outreach and humanitarian work.", href: "/missions" },
  { tag: "Give", title: "Partner with Us", text: "Give once or partner monthly.", href: "/partner" },
];

export type DailyKey = { date: string; excerpt: string; href: string };

/** Sprint 3: replace with the real daily-key query. */
export async function getDailyKey(): Promise<DailyKey> {
  return {
    date: "[Date]",
    excerpt: "[Today's key — a short extract from Divine Keys for Spiritual Exploits.]",
    href: "/read/today",
  };
}
