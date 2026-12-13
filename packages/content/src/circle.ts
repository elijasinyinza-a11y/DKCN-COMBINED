import { sanityFetch } from "./sanity";
import { bookFields, comingSoon } from "./queries";
import { listedBook } from "./reading";
import type { Book, RichText } from "./types";

/**
 * City Builders' Circle (owner, 13 Dec 2026): membership that trains
 * entrepreneurs and strengthens networking. Page copy, prices, training and
 * meetings come from the Studio; members, approvals and payments from Supabase.
 */

/**
 * Membership categories, all paid yearly (owner, 13 Dec 2026): Associate
 * (K300: chosen library books, monthly meetings, recorded training and
 * materials, directory, WhatsApp community, set reading), General (K1,000:
 * whole library, conference and seminar discounts too) and Premium (K2,500:
 * General plus the business opportunities). Lowest first.
 */
export const CIRCLE_TIERS = ["associate", "general", "premium"] as const;
export type CircleTier = (typeof CIRCLE_TIERS)[number];
export const isCircleTier = (v: unknown): v is CircleTier => typeof v === "string" && (CIRCLE_TIERS as readonly string[]).includes(v);
export const circleTierLabel = (t: CircleTier) => (t === "premium" ? "Premium" : t === "associate" ? "Associate" : "General");
/** 0 = Associate, 1 = General, 2 = Premium. */
export const circleTierRank = (t: CircleTier) => CIRCLE_TIERS.indexOf(t);
/** Whether a category includes the whole library (General and Premium). */
export const tierHasLibrary = (t: CircleTier | null | undefined) => t === "general" || t === "premium";

export type CirclePrices = { associate?: number; general?: number; premium?: number };

export type CircleSettings = {
  prices?: CirclePrices;
  intro?: string;
  whoFor?: string;
  about?: RichText;
  associateExtras?: string[];
  generalExtras?: string[];
  premiumExtras?: string[];
  setReading?: Book[];
  /** Books Associate members can read in full online (chosen in the Studio). */
  associateBooks?: Book[];
  /** Members only: never put this on a cached page. */
  whatsappCommunity?: string;
};

/** Public settings: everything except the members' WhatsApp link. */
export function getCircleSettings(): Promise<Omit<CircleSettings, "whatsappCommunity">> {
  const books = (list?: Book[]) => (list ?? []).filter((b) => b && b.visibility !== "hidden").map(comingSoon);
  return sanityFetch(
    `*[_id == "circleSettings"][0]{prices, intro, whoFor, about, associateExtras, generalExtras, premiumExtras, "setReading": setReading[]->{${bookFields}}, "associateBooks": associateBooks[]->{${bookFields}}}`,
    {},
    {},
  ).then((s: Omit<CircleSettings, "whatsappCommunity"> | null) => ({ ...(s ?? {}), setReading: books(s?.setReading), associateBooks: books(s?.associateBooks) }));
}

/**
 * Bookstore slugs of the books Associate members can read in full (owner,
 * 13 Dec 2026: "limited access to the library", books chosen in the Studio).
 * Used by the server before sending a locked chapter.
 */
export function getAssociateBookSlugs(): Promise<string[]> {
  return sanityFetch(`coalesce(*[_id == "circleSettings"][0].associateBooks[]->slug.current, [])`, {}, [] as string[]).then((a) => (a ?? []).filter(Boolean));
}

/** The members' WhatsApp community link (members' area only). */
export function getCircleCommunityLink(): Promise<string | null> {
  return sanityFetch(`*[_id == "circleSettings"][0].whatsappCommunity`, {}, null);
}

export type CircleLesson = {
  _id: string;
  title: string;
  order: number;
  videoUrl?: string;
  duration?: string;
  summary?: string;
  notes?: RichText;
  reading?: { title: string; slug: string } | null;
  files?: { _key: string; title: string; url: string; extension?: string; size?: number }[];
};

export type CircleTrack = { _id: string; title: string; order: number; summary?: string; lessons: CircleLesson[] };

/** Training tracks with their lessons (lessons marked hidden are left out). Members only. */
export function getCircleTraining(): Promise<CircleTrack[]> {
  return sanityFetch(
    `*[_type == "circleTrack"] | order(order asc, title asc){
      _id, title, order, summary,
      "lessons": *[_type == "circleLesson" && track._ref == ^._id && ready != false] | order(order asc, title asc){
        _id, title, order, videoUrl, duration, summary, notes,
        "files": files[defined(file.asset)]{_key, title, "url": file.asset->url, "extension": file.asset->extension, "size": file.asset->size},
        "reading": select(defined(reading) && ${listedBook("reading->")} => reading->{title, "slug": slug.current})
      }
    }[count(lessons) > 0]`,
    {},
    [],
  );
}

export type CircleMeeting = { _id: string; title: string; startsAt: string; joinUrl?: string; recordingUrl?: string; summary?: string };

/** Meetings, newest first (upcoming and past). Members only. */
export function getCircleMeetings(): Promise<CircleMeeting[]> {
  return sanityFetch(`*[_type == "circleMeeting" && defined(startsAt)] | order(startsAt desc)[0...50]{_id, title, startsAt, joinUrl, recordingUrl, summary}`, {}, []);
}

export type CircleEvent = {
  _id: string;
  title: string;
  kind: "conference" | "seminar" | "workshop" | "other";
  startsAt: string;
  endsAt?: string;
  place?: string;
  summary?: string;
  infoUrl?: string;
  generalDiscount?: string;
  premiumDiscount?: string;
  howToClaim?: string;
};

/** Conferences and seminars that haven't ended (members' area). */
export function getCircleEvents(now = new Date().toISOString()): Promise<CircleEvent[]> {
  return sanityFetch(
    `*[_type == "circleEvent" && defined(startsAt) && coalesce(endsAt, startsAt) >= $since] | order(startsAt asc)[0...30]{_id, title, kind, startsAt, endsAt, place, summary, infoUrl, generalDiscount, premiumDiscount, howToClaim}`,
    // Keep an event listed until the day after it ends.
    { since: new Date(new Date(now).getTime() - 24 * 60 * 60 * 1000).toISOString() },
    [],
  );
}

/**
 * Premium opportunities, broken into four activities (owner, 13 Dec 2026).
 * Each has its own heading in the members' area; "activity" says which kind
 * of item it is. Items saved as the old "business" type show under
 * Partnerships and mentoring.
 */
export const OPPORTUNITY_AREAS = [
  {
    kind: "investment",
    title: "Investment",
    summary: "Investor pitch sessions, co-investment and joint ventures among members, and businesses seeking investors.",
    activities: [
      { value: "pitch", title: "Investor pitch session" },
      { value: "coInvestment", title: "Co-investment or joint venture" },
      { value: "seekingInvestors", title: "Business seeking investors" },
    ],
  },
  {
    kind: "financing",
    title: "Financing",
    summary: "Introductions to banks, microfinance and grant funders, help preparing loan and grant applications, and funding calls.",
    activities: [
      { value: "introduction", title: "Introduction to a bank, microfinance or grant funder" },
      { value: "applicationHelp", title: "Help with a loan or grant application" },
      { value: "fundingCall", title: "Funding or grant call" },
    ],
  },
  {
    kind: "tenders",
    title: "Tenders and contracts",
    summary: "Tender and procurement notices, supply contracts, and subcontracting among members.",
    activities: [
      { value: "tender", title: "Tender or procurement notice" },
      { value: "supplyContract", title: "Supply contract" },
      { value: "subcontracting", title: "Subcontracting among members" },
    ],
  },
  {
    kind: "partnerships",
    title: "Partnerships and mentoring",
    summary: "Matching members as suppliers and partners, market linkages, and one-on-one business clinics and mentorship.",
    activities: [
      { value: "partnerMatch", title: "Supplier or partner match" },
      { value: "marketLinkage", title: "Market linkage" },
      { value: "mentoring", title: "Business clinic or mentorship" },
    ],
  },
] as const;

export type OpportunityKind = (typeof OPPORTUNITY_AREAS)[number]["kind"];

/** The members' area heading an opportunity sits under ("business" was the earlier catch-all). */
export const opportunityArea = (kind: string) => OPPORTUNITY_AREAS.find((a) => a.kind === kind) ?? OPPORTUNITY_AREAS[3];

/** Display name of an activity value, if it belongs to the item's area. */
export function opportunityActivityTitle(kind: string, activity?: string | null): string | null {
  const found = (opportunityArea(kind).activities as readonly { value: string; title: string }[]).find((a) => a.value === activity);
  return found?.title ?? null;
}

export type CircleOpportunity = {
  _id: string;
  title: string;
  kind: OpportunityKind | "business";
  activity?: string;
  summary: string;
  body?: RichText;
  howToRespond?: string;
  link?: string;
  postedOn: string;
  closesOn?: string;
};

/**
 * Open business opportunities, newest first. Premium members only: call this
 * only after checking the member's category on the server.
 */
export function getCircleOpportunities(today = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lusaka" })): Promise<CircleOpportunity[]> {
  return sanityFetch(
    `*[_type == "circleOpportunity" && show != false && (!defined(closesOn) || closesOn >= $today)] | order(postedOn desc)[0...50]{_id, title, kind, activity, summary, body, howToRespond, link, postedOn, closesOn}`,
    { today },
    [],
  );
}
