import { NextResponse } from "next/server";
import { createCheckoutSession } from "@/lib/billing";
import { isPlanId } from "@/lib/plans";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { planId?: string; plan?: string };
    const planRaw = (body.planId || body.plan || "").trim().toLowerCase();
    if (!isPlanId(planRaw)) {
      return NextResponse.json({ error: "planId must be free|personal|team" }, { status: 400 });
    }
    if (planRaw === "free") {
      return NextResponse.json({ error: "Free plan does not require checkout" }, { status: 400 });
    }

    const session = await createCheckoutSession({
      planId: planRaw,
      request,
    });

    return NextResponse.json({
      mode: session.mode,
      url: session.url,
      sessionId: session.sessionId,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "checkout failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
