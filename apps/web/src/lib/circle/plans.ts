import { circleTierLabel, type CirclePrices, type CircleTier } from "@dkcn/content";

/**
 * City Builders' Circle membership categories (owner, 13 Dec 2026): General
 * and Premium, each paid yearly, priced in the Studio (City Builders' Circle →
 * Settings). A category with no price can't be paid for yet.
 */
export type CirclePlan = { tier: CircleTier; label: string; price: number };

export const CIRCLE_TIERS: CircleTier[] = ["general", "premium"];

export function circlePlans(prices: CirclePrices | null | undefined): CirclePlan[] {
  return CIRCLE_TIERS.flatMap((tier) => {
    const price = Number(prices?.[tier]);
    return price > 0 ? [{ tier, label: circleTierLabel(tier), price }] : [];
  });
}

/** What a General member pays to move up to Premium for one year already paid (the difference), or null. */
export function upgradePricePerYear(prices: CirclePrices | null | undefined): number | null {
  const general = Number(prices?.general);
  const premium = Number(prices?.premium);
  return general > 0 && premium > general ? premium - general : null;
}

export const isTier = (v: unknown): v is CircleTier => v === "general" || v === "premium";
