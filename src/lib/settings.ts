import { getDb } from "./db";
import { getPlan, isPlanId, type PlanId } from "./plans";

export type WorkspaceSettings = {
  id: number;
  plan_id: PlanId;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  seat_count: number;
  custom_domain: string | null;
  updated_at: string;
};

function ensureSettingsTable() {
  getDb().exec(`
    CREATE TABLE IF NOT EXISTS workspace_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      plan_id TEXT NOT NULL DEFAULT 'free',
      stripe_customer_id TEXT,
      stripe_subscription_id TEXT,
      seat_count INTEGER NOT NULL DEFAULT 1,
      custom_domain TEXT,
      updated_at TEXT NOT NULL
    );
  `);
}

function envPlanOverride(): PlanId | null {
  const raw = (process.env.NEXUS_PLAN || "").trim().toLowerCase();
  if (raw && isPlanId(raw)) return raw;
  return null;
}

export function getWorkspaceSettings(): WorkspaceSettings {
  ensureSettingsTable();
  const override = envPlanOverride();
  let row = getDb()
    .prepare(
      `SELECT id, plan_id, stripe_customer_id, stripe_subscription_id,
              seat_count, custom_domain, updated_at
       FROM workspace_settings WHERE id = 1`,
    )
    .get() as WorkspaceSettings | undefined;

  if (!row) {
    const now = new Date().toISOString();
    const planId = override || "free";
    const plan = getPlan(planId);
    getDb()
      .prepare(
        `INSERT INTO workspace_settings
          (id, plan_id, stripe_customer_id, stripe_subscription_id, seat_count, custom_domain, updated_at)
         VALUES (1, ?, NULL, NULL, ?, NULL, ?)`,
      )
      .run(planId, plan.teamSeats, now);
    row = getDb()
      .prepare(
        `SELECT id, plan_id, stripe_customer_id, stripe_subscription_id,
                seat_count, custom_domain, updated_at
         FROM workspace_settings WHERE id = 1`,
      )
      .get() as WorkspaceSettings;
  }

  if (override && row.plan_id !== override) {
    // Env override wins for self-host unlock without Stripe.
    return { ...row, plan_id: override, seat_count: getPlan(override).teamSeats };
  }

  if (!isPlanId(row.plan_id)) {
    return { ...row, plan_id: "free" };
  }
  return row;
}

export function setWorkspacePlan(input: {
  planId: PlanId;
  stripeCustomerId?: string | null;
  stripeSubscriptionId?: string | null;
  seatCount?: number;
  customDomain?: string | null;
}): WorkspaceSettings {
  ensureSettingsTable();
  getWorkspaceSettings();
  const plan = getPlan(input.planId);
  const now = new Date().toISOString();
  getDb()
    .prepare(
      `UPDATE workspace_settings
       SET plan_id = ?,
           stripe_customer_id = COALESCE(?, stripe_customer_id),
           stripe_subscription_id = COALESCE(?, stripe_subscription_id),
           seat_count = ?,
           custom_domain = COALESCE(?, custom_domain),
           updated_at = ?
       WHERE id = 1`,
    )
    .run(
      input.planId,
      input.stripeCustomerId ?? null,
      input.stripeSubscriptionId ?? null,
      input.seatCount ?? plan.teamSeats,
      input.customDomain ?? null,
      now,
    );
  return getWorkspaceSettings();
}
