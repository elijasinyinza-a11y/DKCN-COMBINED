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
    label: "Watch",
    href: "/watch",
    children: [
      { label: "Moments of Wisdom", href: "/watch/moments-of-wisdom" },
      { label: "DKCN-TV Live", href: "/watch/live" },
      { label: "On Demand", href: "/watch/on-demand" },
      { label: "DKCN News", href: "/watch/news" },
      { label: "Divine Keys Media", href: "/media" },
    ],
  },
  {
    label: "Read",
    href: "/read",
    children: [
      { label: "Divine Keys for Spiritual Exploits", href: "/read" },
      { label: "Volumes", href: "/read/volumes" },
      { label: "Articles", href: "/read/articles" },
      { label: "Subscribe", href: "/subscribe" },
    ],
  },
  {
    label: "Bookstore",
    href: "/bookstore",
    children: [
      { label: "Shop Books", href: "/bookstore" },
      { label: "Publish With Us", href: "/bookstore/publish-with-us" },
    ],
  },
  {
    label: "City Builders",
    href: "/city-builders",
    children: [
      { label: "City Builders' Circle", href: "/city-builders" },
      { label: "Apply to join", href: "/city-builders/join" },
      { label: "Members' area", href: "/city-builders/members" },
    ],
  },
  {
    label: "Missions",
    href: "/missions",
    children: [
      { label: "Community Outreach", href: "/missions/outreach" },
      { label: "Humanitarian Work", href: "/missions/humanitarian" },
    ],
  },
  {
    label: "Partner",
    href: "/partner",
    children: [
      { label: "Become a Partner", href: "/partner" },
      { label: "Give Once", href: "/partner/give" },
      { label: "Where Your Gift Goes", href: "/partner/where-your-gift-goes" },
    ],
  },
  {
    label: "About",
    href: "/about",
    children: [
      { label: "Our Story", href: "/about" },
      { label: "Statement of Faith", href: "/about/statement-of-faith" },
      { label: "Testimonies", href: "/testimonies" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export const legalLinks: NavLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];
