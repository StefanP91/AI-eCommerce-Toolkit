export const FREE_DAILY_AI_LIMIT = 20;
export const PRO_PRICE = 19;
export const PRO_PLAN_NAME = "AI Commerce Suite Pro";

export type ShopPlanId = "free" | "pro";

export type AiAccess = {
  allowed: boolean;
  plan: ShopPlanId;
  used: number;
  limit: number | null;
  subscriptionStatus: string | null;
  /** ISO date when cancelled Pro access ends (then Free). */
  proUntil: string | null;
  /** True when subscription is cancelled but Pro still active until proUntil. */
  cancelPending: boolean;
  code?: "quota_exceeded";
  reason?: string;
};

export const PRO_BENEFITS = [
  "Unlimited AI actions",
  "Bulk optimize & translate",
  "Priority for new tools",
] as const;
