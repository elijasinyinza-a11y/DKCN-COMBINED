import type { SanityImage } from "./sanity";

/** Portable Text from the CMS (rendered by the app's RichText component). */
export type RichText = Array<{ _type: string; _key: string; [key: string]: unknown }>;

export type Programme = "moments-of-wisdom" | "teaching" | "news" | "music-videos" | "worship";

export const programmeLabels: Record<Programme, string> = {
  "moments-of-wisdom": "Moments of Wisdom",
  teaching: "Teaching",
  news: "DKCN News",
  "music-videos": "Music",
  worship: "Live Worship",
};

/** Programmes produced by Divine Keys Media (credited on each video). */
export const mediaProgrammes: Programme[] = ["music-videos", "worship"];

export type Episode = {
  _id: string;
  title: string;
  slug: string;
  programme: Programme;
  date: string;
  videoUrl?: string;
  summary?: string;
  thumbnail?: SanityImage;
  body?: RichText;
  /** Music and Live Worship: the artist, worship group, worship centre or venue. */
  artist?: string;
};

export type Book = {
  _id: string;
  title: string;
  slug: string;
  subtitle?: string;
  series?: string;
  author?: string;
  edition?: string;
  pullQuote?: string;
  /** The DKSE volume linked to this book, if any. */
  volume?: { number: number; slug: string; chapterCount: number } | null;
  /** Chapters online for a book outside the DKSE series (read at /read/books/<slug>). */
  libraryChapterCount?: number;
  cover?: SanityImage;
  /** Optional 3D mockup picture from the Studio; shown instead of the 3D book drawn from the cover. */
  mockup?: SanityImage;
  description?: string;
  body?: RichText;
  formats?: Array<"print" | "digital">;
  priceZmw?: number;
  /** Price of the ebook bought on the site; unset = not for sale. */
  ebookPriceZmw?: number;
  buyUrl?: string;
  featured?: boolean;
  /** Publication date set in the Studio (YYYY-MM-DD), if any. */
  publishedAt?: string;
  /** "comingSoon": listed with a label, not readable or for sale (see reading.ts). */
  visibility?: "shown" | "comingSoon" | "hidden";
};

export type MissionArea = {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  image?: SanityImage;
  body?: RichText;
};

export type MissionStory = {
  _id: string;
  title: string;
  slug: string;
  date: string;
  excerpt?: string;
  image?: SanityImage;
  body?: RichText;
  area?: { title: string; slug: string };
};

export type Article = {
  _id: string;
  title: string;
  slug: string;
  date: string;
  excerpt?: string;
  image?: SanityImage;
  body?: RichText;
};

export type Testimony = {
  _id: string;
  name: string;
  location?: string;
  text: string;
  date?: string;
};

export type CmsPage = {
  title: string;
  intro?: string;
  body?: RichText;
};

export type SiteSettings = {
  nextBroadcast?: string;
  liveStreamUrl?: string;
  /** Large photo in the home page hero (falls back to a default stock photo). */
  heroImage?: SanityImage;
  /** Episode shown beside the motto at the top of the home page (falls back to the latest episode with a video). */
  /** Suggested amounts in ZMW for the giving pages (edited in Site settings). */
  givingAmounts?: number[];
  /** Social account links (see social.ts). */
  socials?: import("./social").SocialLinks;
  /** Ministry WhatsApp number for click-to-chat buttons, international format. */
  whatsappNumber?: string;
  /**
   * Library subscription prices in ZMW, each paid in one go. Subscriptions stay
   * closed until the monthly price is set; an empty longer plan = monthly × months.
   */
  subscriptionPrices?: { weekPass?: number; monthly?: number; threeMonths?: number; sixMonths?: number; twelveMonths?: number };
};
