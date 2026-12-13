import type { CirclePrices } from "@dkcn/content";

/**
 * City Builders' Circle membership plans (owner, 13 Dec 2026): monthly and/or
 * yearly, priced in the Studio (City Builders' Circle → Settings). A plan with
 * no price is not offered. `key` is what the form sends.
 */
export type CirclePlan = { key: "1" | "12"; months: 1 | 12; label: string; price: number; perMonth: number; saving: number };

export function circlePlans(prices: CirclePrices | null | undefined): CirclePlan[] {
  const monthly = Number(prices?.monthly);
  const yearly = Number(prices?.yearly);
  const plans: CirclePlan[] = [];
  if (monthly > 0) plans.push({ key: "1", months: 1, label: "1 month", price: monthly, perMonth: monthly, saving: 0 });
  if (yearly > 0) plans.push({ key: "12", months: 12, label: "12 months", price: yearly, perMonth: yearly / 12, saving: monthly > 0 ? Math.max(0, monthly * 12 - yearly) : 0 });
  return plans;
}
