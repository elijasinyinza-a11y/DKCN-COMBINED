import { CIRCLE_TIERS as TIERS, circleTierLabel, circleTierRank, isCircleTier, type CirclePrices, type CircleTier } from "@dkcn/content";

/**
 * City Builders' Circle membership categories (owner, 13 Dec 2026): Associate,
 * General and Premium, each paid yearly, priced in the Studio (City Builders'
 * Circle → Settings). A category with no price can't be paid for yet.
 */
export type CirclePlan = { tier: CircleTier; label: string; price: number };

export const CIRCLE_TIERS: readonly CircleTier[] = TIERS;

export function circlePlans(prices: CirclePrices | null | undefined): CirclePlan[] {
  return CIRCLE_TIERS.flatMap((tier) => {
    const price = Number(prices?.[tier]);
    return price > 0 ? [{ tier, label: circleTierLabel(tier), price }] : [];
  });
}

/**
 * What it costs to move up to `target` for the years already paid (owner,
 * 13 Dec 2026: pay the difference, same end date). `periods` = the categories
 * of the periods running now or paid ahead; each lower one costs the price
 * gap. Null if nothing to upgrade or a price is missing or not higher.
 */
export function upgradeQuote(prices: CirclePrices | null | undefined, periods: CircleTier[], target: CircleTier): { amount: number; years: number } | null {
  const to = Number(prices?.[target]);
  const lower = periods.filter((t) => circleTierRank(t) < circleTierRank(target));
  if (!lower.length || !(to > 0)) return null;
  let amount = 0;
  for (const t of lower) {
    const from = Number(prices?.[t]);
    if (!(from > 0) || to <= from) return null;
    amount += to - from;
  }
  return { amount: Math.round(amount * 100) / 100, years: lower.length };
}

/** Categories above `tier` that someone could move up to. */
export const higherTiers = (tier: CircleTier) => CIRCLE_TIERS.filter((t) => circleTierRank(t) > circleTierRank(tier));

export const isTier = isCircleTier;
