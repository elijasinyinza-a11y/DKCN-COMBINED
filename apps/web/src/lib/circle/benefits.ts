import type { CircleSettings } from "@dkcn/content";

/**
 * What each membership category includes (owner, 13 Dec 2026). General: the
 * library, learning materials, conference and seminar discounts and similar
 * benefits. Premium: everything in General, plus investment, financing and
 * other business opportunities. Extra lines can be added in the Studio.
 */
export const GENERAL_BENEFITS = [
  "The DKCN library: every ebook online",
  "Training videos and learning materials",
  "Discounts on conferences and seminars",
  "The monthly members' meeting and its recordings",
  "The member directory and the members' WhatsApp community",
];

export const PREMIUM_BENEFITS = ["Investment opportunities", "Financing opportunities", "Other business opportunities"];

export function circleBenefits(settings: Pick<CircleSettings, "generalExtras" | "premiumExtras">) {
  const clean = (a?: string[]) => (a ?? []).map((s) => s?.trim()).filter(Boolean) as string[];
  return {
    general: [...GENERAL_BENEFITS, ...clean(settings.generalExtras)],
    premium: [...PREMIUM_BENEFITS, ...clean(settings.premiumExtras)],
  };
}

/** Short lines for the category choice on the application form. */
export const TIER_POINTS = {
  general: ["Library", "Learning materials", "Conference and seminar discounts", "Meetings and directory"],
  premium: ["Everything in General", "Investment, financing and business opportunities"],
};
