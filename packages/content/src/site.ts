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

export const utilityLinks: NavLink[] = [
  { label: "Testimonies", href: "/testimonies" },
  { label: "Contact", href: "/contact" },
  { label: "Partner Login", href: "/partner/login" },
];

export const mainNav: NavGroup[] = [
  {
    label: "News",
    href: "/watch/news",
    children: [],
  },
  {
    label: "Resources",
    href: "/read",
    children: [
      { label: "Watch", href: "/watch" },
      { label: "Read & Teachings", href: "/read" },
      { label: "Bookstore & Publishing", href: "/bookstore" },
      { label: "Subscribe", href: "/subscribe" },
    ],
  },
  {
    label: "Community",
    href: "/city-builders",
    children: [
      { label: "City Builders' Circle", href: "/city-builders" },
      { label: "Members & Testimonies", href: "/city-builders/members" },
    ],
  },
  {
    label: "Mission",
    href: "/missions",
    children: [
      { label: "Global Missions", href: "/missions" },
      { label: "Partner & Give", href: "/partner" },
    ],
  },
];

export const legalLinks: NavLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];
