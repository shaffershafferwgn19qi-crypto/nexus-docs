import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { PricingActions } from "@/components/pricing-actions";
import { getBillingMode } from "@/lib/billing";
import { getEntitlements } from "@/lib/entitlements";
import { PLANS } from "@/lib/plans";

async function PricingBody() {
  await connection();
  const entitlements = getEntitlements();
  const billingMode = getBillingMode();

  return (
    <div className="shell">
      <header className="hero">
        <p className="brand-mark">Nexus Docs</p>
        <h1>Plans</h1>
        <p className="lede">
          Free keeps share + basic stats + feedback. Paid unlocks higher limits,
          detailed analytics, debranding, and team seats.
        </p>
        <p className="meta">
          Current plan: <strong>{entitlements.planName}</strong> ·{" "}
          {entitlements.documentCount}/{entitlements.maxDocuments} documents ·{" "}
          <Link href="/">Back to dashboard</Link>
        </p>
      </header>

      <div className="pricing-grid">
        {Object.values(PLANS).map((plan) => (
          <section
            key={plan.id}
            className={`panel pricing-card${entitlements.planId === plan.id ? " current" : ""}`}
          >
            <div className="panel-head">
              <h2>{plan.name}</h2>
              <p>
                {plan.priceMonthlyUsd == null
                  ? "Free"
                  : `$${plan.priceMonthlyUsd}/month`}
              </p>
            </div>
            <p>{plan.description}</p>
            <ul className="feature-list">
              <li>Up to {plan.maxDocuments} documents</li>
              <li>{plan.teamSeats} team seat{plan.teamSeats === 1 ? "" : "s"}</li>
              <li>Basic stats: {plan.features.basicStats ? "yes" : "no"}</li>
              <li>Feedback: {plan.features.feedback ? "yes" : "no"}</li>
              <li>
                Detailed analytics:{" "}
                {plan.features.detailedAnalytics ? "yes" : "upgrade"}
              </li>
              <li>
                Debranding: {plan.features.debranding ? "yes" : "Nexus brand shown"}
              </li>
              <li>
                Custom domain flag:{" "}
                {plan.features.customDomain ? "yes" : "no"}
              </li>
            </ul>
          </section>
        ))}
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Upgrade</h2>
          <p>
            Stripe account setup is handled separately. This app reads{" "}
            <code>STRIPE_*</code> env vars when present; otherwise mock checkout
            activates the plan locally for development.
          </p>
        </div>
        <PricingActions
          currentPlanId={entitlements.planId}
          billingMode={billingMode}
        />
      </section>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="shell">
          <header className="hero">
            <p className="brand-mark">Nexus Docs</p>
            <h1>Loading plans…</h1>
          </header>
        </div>
      }
    >
      <PricingBody />
    </Suspense>
  );
}
