import type { SiteSettings } from "@dkcn/content";
import { formatKwacha } from "@/lib/payments/designations";

/** Library subscription lengths in months, each paid in one go. */
export const PLAN_MONTHS = [1, 3, 6, 12] as const;
export type PlanMonths = (typeof PLAN_MONTHS)[number];
/** The short pass (owner, 11 Dec 2026): 7 days, offered when its price is set. */
export const PASS_DAYS = 7;

/**
 * A plan on the Subscribe page. `key` is what the form sends: "7d" for the
 * 7-day pass, otherwise the number of months. Exactly one of months/days is set.
 */
export type Plan = { key: string; months: PlanMonths | null; days: number | null; label: string; price: number; perMonth: number; saving: number };

export const planLabel = (m: number) => (m === 1 ? "1 month" : m === 12 ? "12 months" : `${m} months`);

/**
 * Plans with prices from Site settings. Nothing is on sale until the monthly
 * price is set; a longer plan left empty costs the monthly price × its months.
 * The 7-day pass appears only when its own price is set.
 */
export function plansFromSettings(settings: Pick<SiteSettings, "subscriptionPrices"> | null | undefined): Plan[] {
  const p = settings?.subscriptionPrices;
  const monthly = Number(p?.monthly);
  if (!(monthly > 0)) return [];
  const set: Record<PlanMonths, number | undefined> = { 1: monthly, 3: p?.threeMonths, 6: p?.sixMonths, 12: p?.twelveMonths };
  const plans: Plan[] = PLAN_MONTHS.map((months) => {
    const given = Number(set[months]);
    const price = given > 0 ? given : monthly * months;
    return { key: String(months), months, days: null, label: planLabel(months), price, perMonth: price / months, saving: Math.max(0, monthly * months - price) };
  });
  const week = Number(p?.weekPass);
  if (week > 0) plans.unshift({ key: "7d", months: null, days: PASS_DAYS, label: "7 days", price: week, perMonth: 0, saving: 0 });
  return plans;
}

/** "K50 a month" for the reader's subscribe panels, or null while subscriptions aren't priced. */
export function priceFromLabel(settings: Pick<SiteSettings, "subscriptionPrices"> | null | undefined): string | null {
  const monthly = plansFromSettings(settings).find((p) => p.months === 1);
  return monthly ? `${formatKwacha(monthly.price)} a month` : null;
}

/** "7 days, or 1, 3, 6 or 12 months" — the lengths on sale, for page copy. */
export function planLengthsText(plans: Plan[]): string {
  const base = "1, 3, 6 or 12 months";
  return plans.some((p) => p.days) ? `7 days, or ${base}` : base;
}
