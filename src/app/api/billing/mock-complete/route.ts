import { NextResponse } from "next/server";
import { applyPaidPlan, getBillingMode } from "@/lib/billing";
import { isPlanId } from "@/lib/plans";

export async function GET(request: Request) {
  if (getBillingMode() !== "mock") {
    return NextResponse.json(
      { error: "Mock checkout is disabled when Stripe keys/mode are active" },
      { status: 403 },
    );
  }

  const url = new URL(request.url);
  const planRaw = (url.searchParams.get("plan") || "").trim().toLowerCase();
  if (!isPlanId(planRaw) || planRaw === "free") {
    return NextResponse.json({ error: "plan must be personal or team" }, { status: 400 });
  }

  const settings = applyPaidPlan({
    planId: planRaw,
    customerId: `mock_cus_${planRaw}`,
    subscriptionId: url.searchParams.get("session_id") || `mock_sub_${planRaw}`,
  });

  const accept = request.headers.get("accept") || "";
  if (accept.includes("application/json")) {
    return NextResponse.json({
      ok: true,
      planId: settings.plan_id,
      mode: "mock",
    });
  }

  return NextResponse.redirect(new URL(`/pricing?checkout=success&plan=${planRaw}`, request.url));
}

export async function POST(request: Request) {
  return GET(request);
}
