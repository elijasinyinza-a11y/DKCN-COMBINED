/** Site-wide identity and navigation. Source: DKCN Concept Document (2025). */

export const site = {
  name: "Divine Keys Christian Network",
  shortName: "DKCN",
  motto: "Demonstrating Kingdom Reality.",
  vision: "To demonstrate the prophetic mandate of the church to the world.",
  mission:
    "To enable believers to fulfil their God-ordained purpose through a deeper interaction with the Holy Spirit.",
  objectives: [
    "To advance Kingdom culture in communities.",
    "To demonstrate Kingdom relevance to the world.",
  ],
} as const;

export type NavLink = { label: string; href: string };
export type NavGroup = { label: string; href: string; children: NavLink[] };

/** Top bar (owner-approved menu, 18 Dec 2026). Sign in / My account is added by the site. */
export const utilityLinks: NavLink[] = [
  { label: "About", href: "/about" },
  { label: "Statement of Faith", href: "/about/statement-of-faith" },
  { label: "Contact", href: "/contact" },
  { label: "Partner Login", href: "/partner/login" },
];

/** Main menu (owner-approved, 18 Dec 2026): News · Watch · Read · Bookstore · Community · Missions, plus Give. */
export const mainNav: NavGroup[] = [
  {
    label: "News",
    href: "/watch/news",
    children: [],
  },
  {
    label: "Watch",
    href: "/watch",
    children: [
      { label: "DKCN-TV Live", href: "/watch/live" },
      { label: "Moments of Wisdom", href: "/watch/moments-of-wisdom" },
      { label: "On Demand", href: "/watch/on-demand" },
      { label: "Divine Keys Media", href: "/media" },
    ],
  },
  {
    label: "Read",
    href: "/read",
    children: [
      { label: "Today's Key", href: "/read/keys/today" },
      { label: "DKSE Volumes", href: "/read/volumes" },
      { label: "Articles", href: "/read/articles" },
      { label: "Library Subscription", href: "/subscribe" },
    ],
  },
  {
    label: "Bookstore",
    href: "/bookstore",
    children: [
      { label: "Shop Books & Ebooks", href: "/bookstore" },
      { label: "Publish With Us", href: "/bookstore/publish-with-us" },
    ],
  },
  {
    label: "Community",
    href: "/city-builders",
    children: [
      { label: "City Builders' Circle", href: "/city-builders" },
      { label: "Apply to Join", href: "/city-builders/join" },
      { label: "Testimonies", href: "/testimonies" },
    ],
  },
  {
    label: "Missions",
    href: "/missions",
    children: [
      { label: "Community Outreach", href: "/missions/outreach" },
      { label: "Humanitarian Work", href: "/missions/humanitarian" },
      { label: "Partner Monthly", href: "/partner" },
      { label: "Give Once", href: "/partner/give" },
    ],
  },
];

export const legalLinks: NavLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];
