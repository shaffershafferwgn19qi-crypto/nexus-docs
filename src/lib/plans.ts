export type PlanId = "free" | "personal" | "team";

export type PlanDefinition = {
  id: PlanId;
  name: string;
  priceMonthlyUsd: number | null;
  description: string;
  maxDocuments: number;
  teamSeats: number;
  features: {
    basicStats: boolean;
    feedback: boolean;
    detailedAnalytics: boolean;
    debranding: boolean;
    customDomain: boolean;
  };
};

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: "free",
    name: "Free",
    priceMonthlyUsd: null,
    description: "Basic sharing, open stats, and feedback.",
    maxDocuments: 5,
    teamSeats: 1,
    features: {
      basicStats: true,
      feedback: true,
      detailedAnalytics: false,
      debranding: false,
      customDomain: false,
    },
  },
  personal: {
    id: "personal",
    name: "Personal",
    priceMonthlyUsd: 19,
    description: "Detailed analytics, debranding, custom domain flag, higher limits.",
    maxDocuments: 100,
    teamSeats: 1,
    features: {
      basicStats: true,
      feedback: true,
      detailedAnalytics: true,
      debranding: true,
      customDomain: true,
    },
  },
  team: {
    id: "team",
    name: "Team",
    priceMonthlyUsd: 49,
    description: "Everything in Personal plus multi-seat collaboration.",
    maxDocuments: 500,
    teamSeats: 5,
    features: {
      basicStats: true,
      feedback: true,
      detailedAnalytics: true,
      debranding: true,
      customDomain: true,
    },
  },
};

export function isPlanId(value: string): value is PlanId {
  return value === "free" || value === "personal" || value === "team";
}

export function getPlan(planId: PlanId): PlanDefinition {
  return PLANS[planId];
}

export function paidPlanIds(): PlanId[] {
  return ["personal", "team"];
}
