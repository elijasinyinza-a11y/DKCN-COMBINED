import { sanityFetch } from "./sanity";
import { bookFields, comingSoon } from "./queries";
import { listedBook } from "./reading";
import type { Book, RichText } from "./types";

/**
 * City Builders' Circle (owner, 13 Dec 2026): membership that trains
 * entrepreneurs and strengthens networking. Page copy, prices, training and
 * meetings come from the Studio; members, approvals and payments from Supabase.
 */

export type CirclePrices = { monthly?: number; yearly?: number };

export type CircleSettings = {
  prices?: CirclePrices;
  intro?: string;
  whoFor?: string;
  about?: RichText;
  setReading?: Book[];
  /** Members only: never put this on a cached page. */
  whatsappCommunity?: string;
};

/** Public settings: everything except the members' WhatsApp link. */
export function getCircleSettings(): Promise<Omit<CircleSettings, "whatsappCommunity">> {
  return sanityFetch(
    `*[_id == "circleSettings"][0]{prices, intro, whoFor, about, "setReading": setReading[]->{${bookFields}}}`,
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
};

export type CircleTrack = { _id: string; title: string; order: number; summary?: string; lessons: CircleLesson[] };

/** Training tracks with their lessons (lessons marked hidden are left out). Members only. */
export function getCircleTraining(): Promise<CircleTrack[]> {
  return sanityFetch(
    `*[_type == "circleTrack"] | order(order asc, title asc){
      _id, title, order, summary,
      "lessons": *[_type == "circleLesson" && track._ref == ^._id && ready != false] | order(order asc, title asc){
        _id, title, order, videoUrl, duration, summary, notes,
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
