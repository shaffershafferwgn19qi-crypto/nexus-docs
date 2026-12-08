import { listDocuments } from "./documents";
import { getPlan, type PlanId } from "./plans";
import { getWorkspaceSettings } from "./settings";

export type Entitlements = {
  planId: PlanId;
  planName: string;
  priceMonthlyUsd: number | null;
  maxDocuments: number;
  documentCount: number;
  documentsRemaining: number;
  teamSeats: number;
  seatCount: number;
  customDomain: string | null;
  features: ReturnType<typeof getPlan>["features"];
  canCreateDocument: boolean;
  showBranding: boolean;
};

export function getEntitlements(): Entitlements {
  const settings = getWorkspaceSettings();
  const plan = getPlan(settings.plan_id);
  const documentCount = listDocuments().length;
  const documentsRemaining = Math.max(0, plan.maxDocuments - documentCount);

  return {
    planId: plan.id,
    planName: plan.name,
    priceMonthlyUsd: plan.priceMonthlyUsd,
    maxDocuments: plan.maxDocuments,
    documentCount,
    documentsRemaining,
    teamSeats: plan.teamSeats,
    seatCount: settings.seat_count,
    customDomain: settings.custom_domain,
    features: plan.features,
    canCreateDocument: documentCount < plan.maxDocuments,
    showBranding: !plan.features.debranding,
  };
}

export function assertCanCreateDocument(): void {
  const entitlements = getEntitlements();
  if (!entitlements.canCreateDocument) {
    throw new LimitExceededError(
      `Free/plan document limit reached (${entitlements.maxDocuments}). Upgrade to create more.`,
    );
  }
}

export class LimitExceededError extends Error {
  status = 402;
  constructor(message: string) {
    super(message);
    this.name = "LimitExceededError";
  }
}
