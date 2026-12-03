import { getMissionAreas, getSiteSettings, isSanityConfigured } from "@dkcn/content";

export type Designation = { value: string; label: string };

export const DEFAULT_AMOUNTS = [50, 100, 200, 500];
export const MIN_GIFT = 10;
export const MAX_GIFT = 100_000;

/** General, Global Missions, then each mission area from the Studio. */
export async function getDesignations(): Promise<Designation[]> {
  const base: Designation[] = [
    { value: "general", label: "General — where it's needed most" },
    { value: "global-missions", label: "Global Missions" },
  ];
  // Placeholder mission areas are not offered for real gifts.
  if (!isSanityConfigured) return base;
  const areas = (await getMissionAreas()).filter((a) => !a._id.startsWith("p-"));
  return [...base, ...areas.map((a) => ({ value: `mission:${a.slug}`, label: `Global Missions — ${a.title}` }))];
}

/** Suggested amounts from Site settings in the Studio, or the defaults. */
export async function getGivingAmounts(): Promise<number[]> {
  const settings = await getSiteSettings();
  const amounts = (settings.givingAmounts ?? []).filter((n) => Number.isFinite(n) && n >= MIN_GIFT && n <= MAX_GIFT);
  return amounts.length ? amounts.slice(0, 6) : DEFAULT_AMOUNTS;
}

export const formatKwacha = (n: number) =>
  `K${Number(n).toLocaleString("en-ZM", { minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2, maximumFractionDigits: 2 })}`;
