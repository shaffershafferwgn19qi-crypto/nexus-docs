import { connection } from "next/server";
import { NextResponse } from "next/server";
import { getBillingMode, stripeSecretKey } from "@/lib/billing";
import { getEntitlements } from "@/lib/entitlements";
import { PLANS } from "@/lib/plans";

export async function GET() {
  await connection();
  const entitlements = getEntitlements();
  return NextResponse.json({
    billingMode: getBillingMode(),
    stripeConfigured: Boolean(stripeSecretKey()),
    entitlements,
    plans: Object.values(PLANS).map((plan) => ({
      id: plan.id,
      name: plan.name,
      priceMonthlyUsd: plan.priceMonthlyUsd,
      maxDocuments: plan.maxDocuments,
      teamSeats: plan.teamSeats,
      features: plan.features,
      description: plan.description,
    })),
  });
}
