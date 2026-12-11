import { after, NextResponse, type NextRequest } from "next/server";
import { isValidWebhook } from "@/lib/payments/flutterwave";
import { processPayment } from "@/lib/payments/orders";

/**
 * Flutterwave webhook. Set this URL and a secret hash in the Flutterwave
 * dashboard (Settings → Webhooks); the same hash goes in FLW_WEBHOOK_HASH.
 * The body is only a hint: every payment is re-checked with Flutterwave's
 * verify endpoint before it is recorded.
 */
export async function POST(request: NextRequest) {
  if (!isValidWebhook(request.headers.get("verif-hash"))) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { event?: string; data?: { id?: number } } | null;
  const id = body?.data?.id;
  if (body?.event === "charge.completed" && id) {
    // Reply straight away (Flutterwave expects 200 quickly), then record the payment (gift or order).
    after(() => processPayment(id));
  }
  return NextResponse.json({ ok: true });
}
