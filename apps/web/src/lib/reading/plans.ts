import type { SiteSettings } from "@dkcn/content";
import { formatKwacha } from "@/lib/payments/designations";

/** Library subscription lengths, each paid in one go. */
export const PLAN_MONTHS = [1, 3, 6, 12] as const;
export type PlanMonths = (typeof PLAN_MONTHS)[number];

export type Plan = { months: PlanMonths; label: string; price: number; perMonth: number; saving: number };

export const planLabel = (m: number) => (m === 1 ? "1 month" : m === 12 ? "12 months" : `${m} months`);

/**
 * Plans with prices from Site settings. Nothing is on sale until the monthly
 * price is set; a longer plan left empty costs the monthly price × its months.
 */
export function plansFromSettings(settings: Pick<SiteSettings, "subscriptionPrices"> | null | undefined): Plan[] {
  const p = settings?.subscriptionPrices;
  const monthly = Number(p?.monthly);
  if (!(monthly > 0)) return [];
  const set: Record<PlanMonths, number | undefined> = { 1: monthly, 3: p?.threeMonths, 6: p?.sixMonths, 12: p?.twelveMonths };
  return PLAN_MONTHS.map((months) => {
    const given = Number(set[months]);
    const price = given > 0 ? given : monthly * months;
    return { months, label: planLabel(months), price, perMonth: price / months, saving: Math.max(0, monthly * months - price) };
  });
}

/** "K50 a month" for the reader's subscribe panels, or null while subscriptions aren't priced. */
export function priceFromLabel(settings: Pick<SiteSettings, "subscriptionPrices"> | null | undefined): string | null {
  const monthly = plansFromSettings(settings)[0];
  return monthly ? `${formatKwacha(monthly.price)} a month` : null;
}
