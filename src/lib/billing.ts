import Stripe from "stripe";
import { getPlan, isPlanId, paidPlanIds, type PlanId } from "./plans";
import { setWorkspacePlan } from "./settings";

export type BillingMode = "mock" | "stripe";

export function stripeSecretKey(): string | null {
  const key = (process.env.STRIPE_SECRET_KEY || "").trim();
  return key || null;
}

export function stripeWebhookSecret(): string | null {
  const key = (process.env.STRIPE_WEBHOOK_SECRET || "").trim();
  return key || null;
}

export function stripePriceId(planId: Exclude<PlanId, "free">): string | null {
  if (planId === "personal") {
    return (process.env.STRIPE_PRICE_PERSONAL || "").trim() || null;
  }
  return (process.env.STRIPE_PRICE_TEAM || "").trim() || null;
}

export function getBillingMode(): BillingMode {
  const forced = (process.env.NEXUS_BILLING_MODE || "").trim().toLowerCase();
  if (forced === "mock") return "mock";
  if (forced === "stripe") return "stripe";
  return stripeSecretKey() ? "stripe" : "mock";
}

export function getStripeClient(): Stripe | null {
  const key = stripeSecretKey();
  if (!key) return null;
  // Only construct when a key is present — never call live Stripe otherwise.
  return new Stripe(key);
}

export function appBaseUrl(request?: Request): string {
  if (process.env.NEXUS_APP_URL) return process.env.NEXUS_APP_URL.replace(/\/$/, "");
  if (request) {
    const url = new URL(request.url);
    return `${url.protocol}//${url.host}`;
  }
  return "http://127.0.0.1:3000";
}

export async function createCheckoutSession(input: {
  planId: PlanId;
  request: Request;
}): Promise<{ mode: BillingMode; url: string; sessionId: string }> {
  if (!paidPlanIds().includes(input.planId)) {
    throw new Error("Choose personal or team to upgrade");
  }
  const planId = input.planId as Exclude<PlanId, "free">;
  const mode = getBillingMode();
  const base = appBaseUrl(input.request);

  if (mode === "mock") {
    const sessionId = `mock_cs_${planId}_${Date.now()}`;
    const url = `${base}/api/billing/mock-complete?plan=${planId}&session_id=${sessionId}`;
    return { mode, url, sessionId };
  }

  const stripe = getStripeClient();
  if (!stripe) {
    throw new Error("Stripe mode selected but STRIPE_SECRET_KEY is missing");
  }
  const priceId = stripePriceId(planId);
  if (!priceId) {
    throw new Error(
      `Missing Stripe price id env for ${planId} (STRIPE_PRICE_PERSONAL / STRIPE_PRICE_TEAM)`,
    );
  }

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${base}/pricing?checkout=success&plan=${planId}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/pricing?checkout=cancel`,
    metadata: { nexus_plan: planId },
    subscription_data: { metadata: { nexus_plan: planId } },
  });

  if (!session.url) throw new Error("Stripe did not return a checkout URL");
  return { mode, url: session.url, sessionId: session.id };
}

export function applyPaidPlan(input: {
  planId: PlanId;
  customerId?: string | null;
  subscriptionId?: string | null;
}) {
  if (!isPlanId(input.planId) || input.planId === "free") {
    throw new Error("Invalid paid plan");
  }
  const plan = getPlan(input.planId);
  return setWorkspacePlan({
    planId: input.planId,
    stripeCustomerId: input.customerId ?? null,
    stripeSubscriptionId: input.subscriptionId ?? null,
    seatCount: plan.teamSeats,
  });
}

export function downgradeToFree() {
  return setWorkspacePlan({
    planId: "free",
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    seatCount: 1,
  });
}

export async function handleStripeWebhook(rawBody: string, signature: string | null) {
  const stripe = getStripeClient();
  const secret = stripeWebhookSecret();
  if (!stripe || !secret) {
    throw new Error("Stripe webhook requires STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET");
  }
  if (!signature) throw new Error("Missing Stripe-Signature header");

  const event = stripe.webhooks.constructEvent(rawBody, signature, secret);

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const planMeta = session.metadata?.nexus_plan;
    if (planMeta && isPlanId(planMeta) && planMeta !== "free") {
      applyPaidPlan({
        planId: planMeta,
        customerId:
          typeof session.customer === "string" ? session.customer : session.customer?.id,
        subscriptionId:
          typeof session.subscription === "string"
            ? session.subscription
            : session.subscription?.id,
      });
    }
  }

  if (event.type === "customer.subscription.deleted") {
    downgradeToFree();
  }

  if (event.type === "customer.subscription.updated") {
    const sub = event.data.object as Stripe.Subscription;
    const planMeta = sub.metadata?.nexus_plan;
    if (sub.status === "active" && planMeta && isPlanId(planMeta) && planMeta !== "free") {
      applyPaidPlan({
        planId: planMeta,
        customerId: typeof sub.customer === "string" ? sub.customer : sub.customer.id,
        subscriptionId: sub.id,
      });
    }
    if (sub.status === "canceled" || sub.status === "unpaid") {
      downgradeToFree();
    }
  }

  return { received: true, type: event.type };
}
