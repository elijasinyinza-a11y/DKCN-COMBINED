import { sanityFetch } from "./sanity";
import { bookFields, comingSoon } from "./queries";
import { listedBook } from "./reading";
import type { Book, RichText } from "./types";

/**
 * City Builders' Circle (owner, 13 Dec 2026): membership that trains
 * entrepreneurs and strengthens networking. Page copy, prices, training and
 * meetings come from the Studio; members, approvals and payments from Supabase.
 */

/** Membership categories (owner, 13 Dec 2026), both paid yearly. */
export type CircleTier = "general" | "premium";
export const circleTierLabel = (t: CircleTier) => (t === "premium" ? "Premium" : "General");

export type CirclePrices = { general?: number; premium?: number };

export type CircleSettings = {
  prices?: CirclePrices;
  intro?: string;
  whoFor?: string;
  about?: RichText;
  generalExtras?: string[];
  premiumExtras?: string[];
  setReading?: Book[];
  /** Members only: never put this on a cached page. */
  whatsappCommunity?: string;
};

/** Public settings: everything except the members' WhatsApp link. */
export function getCircleSettings(): Promise<Omit<CircleSettings, "whatsappCommunity">> {
  return sanityFetch(
    `*[_id == "circleSettings"][0]{prices, intro, whoFor, about, generalExtras, premiumExtras, "setReading": setReading[]->{${bookFields}}}`,
    {},
    {},
  ).then((s: Omit<CircleSettings, "whatsappCommunity">) => ({ ...s, setReading: (s.setReading ?? []).filter((b) => b && b.visibility !== "hidden").map(comingSoon) }));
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

export type CircleOpportunity = {
  _id: string;
  title: string;
  kind: "investment" | "financing" | "business";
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
    `*[_type == "circleOpportunity" && show != false && (!defined(closesOn) || closesOn >= $today)] | order(postedOn desc)[0...50]{_id, title, kind, summary, body, howToRespond, link, postedOn, closesOn}`,
    { today },
    [],
  );
}
