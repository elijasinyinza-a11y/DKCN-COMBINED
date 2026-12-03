import "server-only";
import { timingSafeEqual } from "node:crypto";

/**
 * Flutterwave (v3 API) — hosted checkout, monthly payment plans and
 * transaction verification. Secret values are server-only environment
 * variables (set as Secret in Vercel, never NEXT_PUBLIC_).
 */
const API = "https://api.flutterwave.com/v3";
const secretKey = process.env.FLW_SECRET_KEY ?? "";
const webhookHash = process.env.FLW_WEBHOOK_HASH ?? "";

export const isPaymentsConfigured = secretKey.startsWith("FLWSECK") && webhookHash.length >= 16;

async function flw<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Bearer ${secretKey}`, "Content-Type": "application/json" },
    body: init?.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { status?: string; message?: string; data?: unknown };
  if (!res.ok || json.status !== "success") {
    throw new Error(`Flutterwave ${path}: ${res.status} ${json.message ?? ""}`.trim());
  }
  return json.data as T;
}

export type CheckoutInput = {
  txRef: string;
  amount: number;
  email: string;
  name?: string | null;
  phone?: string | null;
  redirectUrl: string;
  title: string;
  description: string;
  /** "card,mobilemoneyzambia" for one-time gifts; "card" for automatic monthly. */
  paymentOptions: string;
  paymentPlanId?: number | null;
  meta?: Record<string, string>;
};

/** Create a hosted checkout link (Flutterwave Standard). */
export async function createCheckoutLink(input: CheckoutInput): Promise<string> {
  const data = await flw<{ link: string }>("/payments", {
    method: "POST",
    body: {
      tx_ref: input.txRef,
      amount: input.amount,
      currency: "ZMW",
      redirect_url: input.redirectUrl,
      payment_options: input.paymentOptions,
      payment_plan: input.paymentPlanId ?? undefined,
      customer: { email: input.email, name: input.name ?? undefined, phonenumber: input.phone ?? undefined },
      customizations: { title: input.title, description: input.description },
      meta: input.meta,
    },
  });
  return data.link;
}

export type VerifiedTransaction = {
  id: number;
  tx_ref: string;
  flw_ref: string;
  amount: number;
  charged_amount: number;
  currency: string;
  status: string; // "successful" | "failed" | "pending" …
  payment_type: string;
  plan?: number | null;
  payment_plan?: number | null;
  customer: { email: string; name?: string; phone_number?: string };
};

/** Ask Flutterwave directly for a transaction (never trust redirects or webhooks on their own). */
export function verifyTransaction(id: number | string): Promise<VerifiedTransaction> {
  return flw<VerifiedTransaction>(`/transactions/${encodeURIComponent(String(id))}/verify`);
}

/** Create a monthly payment plan for a given amount in ZMW. */
export async function createMonthlyPlan(amount: number): Promise<number> {
  const data = await flw<{ id: number }>("/payment-plans", {
    method: "POST",
    body: { amount, name: `DKCN monthly partnership K${amount}`, interval: "monthly", currency: "ZMW" },
  });
  return data.id;
}

/** Cancel a customer's subscription(s) on a plan. Returns how many were cancelled. */
export async function cancelSubscriptions(email: string, planId: number): Promise<number> {
  const subs = await flw<{ id: number; plan: number; status: string }[]>(`/subscriptions?email=${encodeURIComponent(email)}`);
  const active = (subs ?? []).filter((s) => Number(s.plan) === Number(planId) && s.status === "active");
  for (const s of active) await flw(`/subscriptions/${s.id}/cancel`, { method: "PUT" });
  return active.length;
}

/** Check the `verif-hash` header Flutterwave sends with each webhook. */
export function isValidWebhook(headerValue: string | null): boolean {
  if (!webhookHash || !headerValue) return false;
  const a = Buffer.from(headerValue);
  const b = Buffer.from(webhookHash);
  return a.length === b.length && timingSafeEqual(a, b);
}
