import { NextResponse } from "next/server";
import { getBillingMode, handleStripeWebhook, stripeSecretKey } from "@/lib/billing";

export async function POST(request: Request) {
  if (getBillingMode() === "mock" && !stripeSecretKey()) {
    return NextResponse.json(
      {
        ok: true,
        mode: "mock",
        message:
          "Webhook accepted in mock mode without calling Stripe. Configure STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET for live verification.",
      },
      { status: 200 },
    );
  }

  try {
    const rawBody = await request.text();
    const signature = request.headers.get("stripe-signature");
    const result = await handleStripeWebhook(rawBody, signature);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "webhook failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
