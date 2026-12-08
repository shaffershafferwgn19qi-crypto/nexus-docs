import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { PricingActions } from "@/components/pricing-actions";
import { SiteChrome } from "@/components/site-chrome";
import { getBillingMode } from "@/lib/billing";
import { getEntitlements } from "@/lib/entitlements";
import { PLANS } from "@/lib/plans";

export const metadata: Metadata = {
  title: { absolute: "Pricing — Nexus Docs" },
  description:
    "Free proposal sharing with basic stats and feedback. Personal $19/mo and Team $49/mo for higher limits, debranding, and detailed analytics.",
};

async function PricingBody() {
  await connection();
  const entitlements = getEntitlements();
  const billingMode = getBillingMode();

  return (
    <>
      <SiteChrome />
      <div className="shell pricing-shell">
        <header className="hero pricing-hero">
          <p className="brand-mark">Nexus Docs</p>
          <h1>Simple plans for proposal work</h1>
          <p className="lede">
            Start free for share links, open stats, and feedback. Upgrade when
            you need higher limits, debranding, or team seats.
          </p>
          <p className="meta">
            This workspace: <strong>{entitlements.planName}</strong> ·{" "}
            {entitlements.documentCount}/{entitlements.maxDocuments} documents ·{" "}
            <Link href="/app">Open app</Link>
          </p>
        </header>

        <div className="pricing-grid launch-pricing-grid">
          {Object.values(PLANS).map((plan) => {
            const isCurrent = entitlements.planId === plan.id;
            const isFeatured = plan.id === "personal";
            return (
              <section
                key={plan.id}
                className={`panel pricing-card${isCurrent ? " current" : ""}${isFeatured ? " featured" : ""}`}
              >
                {isFeatured ? (
                  <p className="pricing-eyebrow">Most freelancers start here</p>
                ) : (
                  <p className="pricing-eyebrow muted-eyebrow">&nbsp;</p>
                )}
                <div className="panel-head">
                  <h2>{plan.name}</h2>
                  <p className="pricing-price">
                    {plan.priceMonthlyUsd == null
                      ? "$0"
                      : `$${plan.priceMonthlyUsd}`}
                    <span>
                      {plan.priceMonthlyUsd == null ? " forever" : "/month"}
                    </span>
                  </p>
                </div>
                <p>{plan.description}</p>
                <ul className="feature-list">
                  <li>Up to {plan.maxDocuments} active documents</li>
                  <li>
                    {plan.teamSeats} team seat{plan.teamSeats === 1 ? "" : "s"}
                  </li>
                  <li>Share links + public viewer</li>
                  <li>Basic open stats + feedback form</li>
                  <li>
                    Detailed analytics:{" "}
                    {plan.features.detailedAnalytics ? "included" : "upgrade"}
                  </li>
                  <li>
                    Remove Nexus branding:{" "}
                    {plan.features.debranding ? "included" : "not on Free"}
                  </li>
                  <li>
                    Custom domain flag:{" "}
                    {plan.features.customDomain ? "included" : "not on Free"}
                  </li>
                </ul>
                {isCurrent ? (
                  <p className="success-text">Current plan on this install</p>
                ) : null}
              </section>
            );
          })}
        </div>

        <section className="panel">
          <div className="panel-head">
            <h2>Upgrade this install</h2>
            <p>
              Hosted billing uses Stripe when <code>STRIPE_*</code> keys are
              configured. Without keys, checkout runs in local mock mode for
              development — no charges.
            </p>
          </div>
          <PricingActions
            currentPlanId={entitlements.planId}
            billingMode={billingMode}
          />
        </section>

        <p className="pricing-footnote meta">
          Self-hosting? Unlock paid features without Stripe via{" "}
          <code>NEXUS_PLAN=personal</code> or <code>NEXUS_PLAN=team</code>. See
          the README.
        </p>
      </div>
    </>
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
