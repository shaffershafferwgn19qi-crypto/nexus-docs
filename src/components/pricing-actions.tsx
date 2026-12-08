"use client";

import { useState, useTransition } from "react";
import type { PlanId } from "@/lib/plans";

export function PricingActions({
  currentPlanId,
  billingMode,
}: {
  currentPlanId: PlanId;
  billingMode: "mock" | "stripe";
}) {
  const [error, setError] = useState<string | null>(null);
  const [pendingPlan, setPendingPlan] = useState<PlanId | null>(null);
  const [pending, startTransition] = useTransition();

  function upgrade(planId: Exclude<PlanId, "free">) {
    setError(null);
    setPendingPlan(planId);
    startTransition(async () => {
      try {
        const response = await fetch("/api/billing/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planId }),
        });
        const payload = (await response.json()) as {
          error?: string;
          url?: string;
        };
        if (!response.ok || !payload.url) {
          setError(payload.error || "Checkout failed");
          setPendingPlan(null);
          return;
        }
        window.location.href = payload.url;
      } catch {
        setError("Network error");
        setPendingPlan(null);
      }
    });
  }

  return (
    <div className="pricing-actions">
      <p className="meta">
        Billing mode: <code>{billingMode}</code>
        {billingMode === "mock"
          ? " (no Stripe keys — upgrades activate locally without charging)"
          : " (Stripe Checkout)"}
      </p>
      <div className="pricing-buttons">
        <button
          type="button"
          className="primary-btn"
          disabled={pending || currentPlanId === "personal"}
          onClick={() => upgrade("personal")}
        >
          {pending && pendingPlan === "personal"
            ? "Redirecting…"
            : currentPlanId === "personal"
              ? "Current: Personal"
              : "Upgrade Personal — $19/mo"}
        </button>
        <button
          type="button"
          className="primary-btn"
          disabled={pending || currentPlanId === "team"}
          onClick={() => upgrade("team")}
        >
          {pending && pendingPlan === "team"
            ? "Redirecting…"
            : currentPlanId === "team"
              ? "Current: Team"
              : "Upgrade Team — $49/mo"}
        </button>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
    </div>
  );
}
