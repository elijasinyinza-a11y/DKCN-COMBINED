import { OPPORTUNITY_AREAS, type CircleSettings } from "@dkcn/content";

/**
 * What each membership category includes (owner, 13 Dec 2026).
 * Associate: limited library (books chosen in the Studio), monthly online
 * meetings, recorded training materials, the member directory (plus the
 * WhatsApp community, downloadable materials and set reading).
 * General: the whole library, learning materials, conference and seminar
 * discounts and similar benefits.
 * Premium: everything in General, plus business opportunities broken into
 * four activities. Extra lines can be added in the Studio.
 */
export const ASSOCIATE_BENEFITS = [
  "Selected books from the DKCN library, read in full online",
  "The monthly online members' meeting and its recordings",
  "Recorded training and downloadable learning materials",
  "The member directory and the members' WhatsApp community",
];

export const GENERAL_BENEFITS = [
  "The whole DKCN library: every ebook online",
  "Training videos and learning materials",
  "Discounts on conferences and seminars",
  "The monthly members' meeting and its recordings",
  "The member directory and the members' WhatsApp community",
];

export const PREMIUM_BENEFITS = OPPORTUNITY_AREAS.map((a) => `${a.title}: ${a.summary.charAt(0).toLowerCase()}${a.summary.slice(1).replace(/\.$/, "")}`);

export function circleBenefits(settings: Pick<CircleSettings, "associateExtras" | "generalExtras" | "premiumExtras">) {
  const clean = (a?: string[]) => (a ?? []).map((s) => s?.trim()).filter(Boolean) as string[];
  return {
    associate: [...ASSOCIATE_BENEFITS, ...clean(settings.associateExtras)],
    general: [...GENERAL_BENEFITS, ...clean(settings.generalExtras)],
    premium: [...PREMIUM_BENEFITS, ...clean(settings.premiumExtras)],
  };
}

/** Short lines for the category choice on the application form. */
export const TIER_POINTS = {
  associate: ["Selected library books", "Monthly online meetings", "Recorded training", "Directory"],
  general: ["Whole library", "Learning materials", "Conference and seminar discounts", "Meetings and directory"],
  premium: ["Everything in General", "Investment, financing, tenders and contracts, partnerships and mentoring"],
};
