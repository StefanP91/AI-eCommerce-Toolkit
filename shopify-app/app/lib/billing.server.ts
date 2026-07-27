import prisma from "../db.server";
import {
  FREE_DAILY_AI_LIMIT,
  PRO_PLAN_NAME,
  PRO_PRICE,
  type AiAccess,
  type ShopPlanId,
} from "./billing";

export {
  FREE_DAILY_AI_LIMIT,
  PRO_PLAN_NAME,
  PRO_PRICE,
  type AiAccess,
  type ShopPlanId,
} from "./billing";

type ShopPlanRow = {
  shop: string;
  plan: string;
  subscriptionId: string | null;
  subscriptionStatus: string | null;
  trialEndsAt: Date | null;
  proUntil: Date | null;
};

type ShopifyAdmin = {
  graphql: (
    query: string,
    options?: { variables?: Record<string, unknown> },
  ) => Promise<Response>;
};

function todayKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function useTestCharges(): boolean {
  if (process.env.BILLING_TEST_CHARGES === "0") return false;
  if (process.env.BILLING_TEST_CHARGES === "1") return true;
  return process.env.NODE_ENV !== "production";
}

export function useDevBillingBypass(): boolean {
  // Never allow billing bypass in production — App Store / live shops must use Billing API.
  if (process.env.NODE_ENV === "production") return false;
  const raw = (process.env.BILLING_DEV_BYPASS || "").trim();
  return raw === "1" || raw.toLowerCase() === "true";
}

const PUBLIC_DISTRIBUTION_HELP =
  process.env.NODE_ENV === "production"
    ? "Billing is temporarily unavailable. Please try again later or contact support."
    : "Shopify Billing needs Public distribution. In Partner Dashboard → your app → Distribution, choose Public (Draft is fine — no App Store listing required). Or set BILLING_DEV_BYPASS=1 in shopify-app/.env to simulate Pro locally.";

function friendlyBillingError(message: string): string {
  if (/public distribution/i.test(message) || /custom apps? cannot use billing/i.test(message)) {
    return PUBLIC_DISTRIBUTION_HELP;
  }
  return message;
}

export async function getShopBilling(shop: string): Promise<ShopPlanRow> {
  const existing = await prisma.shopPlan.findUnique({ where: { shop } });
  if (existing) return existing;

  return prisma.shopPlan.create({
    data: {
      shop,
      plan: "free",
      subscriptionId: null,
      subscriptionStatus: null,
      trialEndsAt: null,
      proUntil: null,
    },
  });
}

async function upsertShopPlan(input: {
  shop: string;
  plan: string;
  subscriptionId?: string | null;
  subscriptionStatus?: string | null;
  proUntil?: Date | null;
}) {
  const hasProUntil = Object.prototype.hasOwnProperty.call(input, "proUntil");
  return prisma.shopPlan.upsert({
    where: { shop: input.shop },
    create: {
      shop: input.shop,
      plan: input.plan,
      subscriptionId: input.subscriptionId ?? null,
      subscriptionStatus: input.subscriptionStatus ?? null,
      trialEndsAt: null,
      proUntil: hasProUntil ? (input.proUntil ?? null) : null,
    },
    update: {
      plan: input.plan,
      subscriptionId: input.subscriptionId ?? null,
      subscriptionStatus: input.subscriptionStatus ?? null,
      ...(hasProUntil ? { proUntil: input.proUntil ?? null } : {}),
    },
  });
}

/** If cancelled Pro period ended, downgrade to Free. */
export async function expireProIfNeeded(shop: string): Promise<ShopPlanRow> {
  const billing = await getShopBilling(shop);
  if (
    billing.plan === "pro" &&
    billing.proUntil &&
    billing.proUntil.getTime() <= Date.now()
  ) {
    return upsertShopPlan({
      shop,
      plan: "free",
      subscriptionId: billing.subscriptionId,
      subscriptionStatus: "EXPIRED",
      proUntil: null,
    });
  }
  return billing;
}

function isCancelPending(billing: ShopPlanRow): boolean {
  const status = (billing.subscriptionStatus || "").toUpperCase();
  return (
    billing.plan === "pro" &&
    Boolean(billing.proUntil && billing.proUntil.getTime() > Date.now()) &&
    (status === "CANCELLED" || status === "CANCELED")
  );
}

function formatProUntilLabel(date: Date): string {
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export async function getDailyUsage(shop: string, day = todayKey()) {
  const row = await prisma.aiUsageDaily.findUnique({
    where: { shop_day: { shop, day } },
    select: { count: true },
  });
  return row?.count ?? 0;
}

export async function incrementDailyUsage(
  shop: string,
  amount = 1,
  day = todayKey(),
) {
  await prisma.aiUsageDaily.upsert({
    where: { shop_day: { shop, day } },
    create: { shop, day, count: amount },
    update: { count: { increment: amount } },
  });
}

export async function canUseAi(shop: string): Promise<AiAccess> {
  const billing = await expireProIfNeeded(shop);
  const plan = (billing.plan === "pro" ? "pro" : "free") as ShopPlanId;
  const used = await getDailyUsage(shop);
  const proUntil =
    billing.proUntil && billing.proUntil.getTime() > Date.now()
      ? billing.proUntil.toISOString()
      : null;
  const cancelPending = isCancelPending(billing);

  if (plan === "pro") {
    return {
      allowed: true,
      plan,
      used,
      limit: null,
      subscriptionStatus: billing.subscriptionStatus,
      proUntil,
      cancelPending,
    };
  }

  if (used >= FREE_DAILY_AI_LIMIT) {
    return {
      allowed: false,
      plan: "free",
      used,
      limit: FREE_DAILY_AI_LIMIT,
      subscriptionStatus: billing.subscriptionStatus,
      proUntil: null,
      cancelPending: false,
      code: "quota_exceeded",
      reason: `Daily free limit reached (${used}/${FREE_DAILY_AI_LIMIT}). Upgrade to Pro for unlimited AI.`,
    };
  }

  return {
    allowed: true,
    plan: "free",
    used,
    limit: FREE_DAILY_AI_LIMIT,
    subscriptionStatus: billing.subscriptionStatus,
    proUntil: null,
    cancelPending: false,
  };
}

export function quotaExceededPayload(access: AiAccess) {
  return {
    ok: false as const,
    error:
      access.reason ||
      `Daily free limit reached (${access.used}/${access.limit ?? FREE_DAILY_AI_LIMIT}). Upgrade to Pro for unlimited AI.`,
    code: "quota_exceeded" as const,
    used: access.used,
    limit: access.limit ?? FREE_DAILY_AI_LIMIT,
  };
}

export async function consumeAiAction(shop: string | undefined) {
  if (!shop) return { ok: true as const };
  const access = await canUseAi(shop);
  if (!access.allowed) {
    return quotaExceededPayload(access);
  }
  if (access.plan === "free") {
    await incrementDailyUsage(shop);
  }
  return { ok: true as const, access };
}

export async function requireAiAccess(shop: string | undefined) {
  if (!shop) {
    return { allowed: true as const } as const;
  }
  const access = await canUseAi(shop);
  if (!access.allowed) {
    return { allowed: false as const, deny: quotaExceededPayload(access) };
  }
  return { allowed: true as const, access };
}

export async function requireProPlan(shop: string | undefined) {
  if (!shop) {
    return { allowed: true as const } as const;
  }
  const access = await canUseAi(shop);
  if (access.plan === "pro") {
    return { allowed: true as const, access };
  }
  return {
    allowed: false as const,
    deny: {
      ok: false as const,
      error: "Bulk actions are a Pro feature. Upgrade in Settings to unlock.",
      code: "upgrade_required" as const,
      used: access.used,
      limit: access.limit ?? FREE_DAILY_AI_LIMIT,
    },
  };
}

export async function recordAiUsageIfFree(shop: string | undefined) {
  if (!shop) return;
  const access = await canUseAi(shop);
  if (access.plan !== "pro") {
    await incrementDailyUsage(shop);
  }
}

export async function buildBillingReturnUrl(
  admin: ShopifyAdmin,
  shop: string,
  appPath = "/app/settings",
) {
  const path = appPath.startsWith("/") ? appPath : `/${appPath}`;

  try {
    const response = await admin.graphql(
      `#graphql
        query BillingReturnLaunchUrl {
          currentAppInstallation {
            launchUrl
          }
        }`,
    );
    const json = await response.json();
    const launchUrl = String(
      json.data?.currentAppInstallation?.launchUrl || "",
    ).replace(/\/$/, "");

    // Must return into Shopify Admin embed — tunnel-only URLs show a blank page.
    if (launchUrl.includes("admin.shopify.com")) {
      return `${launchUrl}${path}?billing=1`;
    }
  } catch {
    // fall through to constructed Admin URL
  }

  const store = shop.replace(/\.myshopify\.com$/i, "");
  const apiKey = process.env.SHOPIFY_API_KEY?.trim() || "";
  return `https://admin.shopify.com/store/${store}/apps/${apiKey}${path}?billing=1`;
}

export async function createProSubscription(
  admin: ShopifyAdmin,
  shop: string,
  returnUrl: string,
): Promise<{
  confirmationUrl: string;
  subscriptionId: string;
  usedDevBypass: boolean;
}> {
  // Always use Shopify Billing API for Upgrade.
  // BILLING_DEV_BYPASS only enables the Settings Free/Pro toggle — it must not skip checkout.

  const response = await admin.graphql(
    `#graphql
      mutation CreateProSubscription(
        $name: String!
        $returnUrl: URL!
        $test: Boolean
        $lineItems: [AppSubscriptionLineItemInput!]!
      ) {
        appSubscriptionCreate(
          name: $name
          returnUrl: $returnUrl
          test: $test
          lineItems: $lineItems
          trialDays: 0
        ) {
          confirmationUrl
          appSubscription {
            id
            status
          }
          userErrors {
            field
            message
          }
        }
      }`,
    {
      variables: {
        name: PRO_PLAN_NAME,
        returnUrl,
        test: useTestCharges(),
        lineItems: [
          {
            plan: {
              appRecurringPricingDetails: {
                price: {
                  amount: PRO_PRICE,
                  currencyCode: "USD",
                },
                interval: "EVERY_30_DAYS",
              },
            },
          },
        ],
      },
    },
  );

  const json = await response.json();
  const topErrors = Array.isArray(json.errors)
    ? json.errors.map((e: { message?: string }) => e.message || "Billing error")
    : [];
  if (topErrors.length) {
    throw new Error(friendlyBillingError(topErrors.join(", ")));
  }

  const payload = json.data?.appSubscriptionCreate;
  const errors = payload?.userErrors || [];
  if (errors.length) {
    throw new Error(
      friendlyBillingError(
        errors.map((e: { message: string }) => e.message).join(", "),
      ),
    );
  }

  const confirmationUrl = payload?.confirmationUrl as string | undefined;
  const subscriptionId = payload?.appSubscription?.id as string | undefined;
  if (!confirmationUrl || !subscriptionId) {
    throw new Error("Shopify did not return a billing confirmation URL");
  }

  await upsertShopPlan({
    shop,
    plan: "free",
    subscriptionId,
    subscriptionStatus: "PENDING",
    proUntil: null,
  });

  return { confirmationUrl, subscriptionId, usedDevBypass: false };
}

export async function cancelProSubscription(
  admin: ShopifyAdmin,
  shop: string,
): Promise<{ proUntil: Date; message: string }> {
  if (useDevBillingBypass()) {
    const until = new Date();
    until.setUTCDate(until.getUTCDate() + 30);
    await upsertShopPlan({
      shop,
      plan: "pro",
      subscriptionId: `gid://shopify/AppSubscription/dev-${shop}`,
      subscriptionStatus: "CANCELLED",
      proUntil: until,
    });
    return {
      proUntil: until,
      message: `Subscription cancelled. Pro stays active until ${formatProUntilLabel(until)}, then your plan changes to Free.`,
    };
  }

  const billing = await getShopBilling(shop);
  if (billing.plan !== "pro") {
    throw new Error("No active Pro subscription to cancel");
  }
  if (isCancelPending(billing) && billing.proUntil) {
    return {
      proUntil: billing.proUntil,
      message: `Subscription already cancelled. Pro stays active until ${formatProUntilLabel(billing.proUntil)}, then your plan changes to Free.`,
    };
  }

  let subscriptionId = billing.subscriptionId;
  if (!subscriptionId) {
    const synced = await syncSubscriptionFromShopify(admin, shop);
    subscriptionId = synced.subscriptionId;
  }
  if (!subscriptionId) {
    throw new Error("Could not find your Shopify subscription to cancel");
  }

  const response = await admin.graphql(
    `#graphql
      mutation CancelProSubscription($id: ID!) {
        appSubscriptionCancel(id: $id, prorate: false) {
          appSubscription {
            id
            status
            currentPeriodEnd
          }
          userErrors {
            field
            message
          }
        }
      }`,
    { variables: { id: subscriptionId } },
  );

  const json = await response.json();
  const topErrors = Array.isArray(json.errors)
    ? json.errors.map((e: { message?: string }) => e.message || "Billing error")
    : [];
  if (topErrors.length) {
    throw new Error(friendlyBillingError(topErrors.join(", ")));
  }

  const payload = json.data?.appSubscriptionCancel;
  const errors = payload?.userErrors || [];
  if (errors.length) {
    throw new Error(
      friendlyBillingError(
        errors.map((e: { message: string }) => e.message).join(", "),
      ),
    );
  }

  const sub = payload?.appSubscription as
    | {
        id?: string;
        status?: string;
        currentPeriodEnd?: string | null;
      }
    | undefined;

  let proUntil: Date | null = sub?.currentPeriodEnd
    ? new Date(sub.currentPeriodEnd)
    : null;

  if (!proUntil || Number.isNaN(proUntil.getTime())) {
    // Fallback: query subscription period end
    const lookup = await admin.graphql(
      `#graphql
        query SubscriptionPeriodEnd($id: ID!) {
          node(id: $id) {
            ... on AppSubscription {
              id
              status
              currentPeriodEnd
            }
          }
        }`,
      { variables: { id: subscriptionId } },
    );
    const lookupJson = await lookup.json();
    const end = lookupJson.data?.node?.currentPeriodEnd as string | undefined;
    if (end) proUntil = new Date(end);
  }

  if (!proUntil || Number.isNaN(proUntil.getTime())) {
    // Last resort: keep Pro for one 30-day billing cycle from now
    proUntil = new Date();
    proUntil.setUTCDate(proUntil.getUTCDate() + 30);
  }

  await upsertShopPlan({
    shop,
    plan: "pro",
    subscriptionId: sub?.id || subscriptionId,
    subscriptionStatus: "CANCELLED",
    proUntil,
  });

  return {
    proUntil,
    message: `Subscription cancelled. Pro stays active until ${formatProUntilLabel(proUntil)}, then your plan changes to Free.`,
  };
}

export async function syncSubscriptionFromShopify(
  admin: ShopifyAdmin,
  shop: string,
) {
  // Local bypass: plan is controlled in Settings (dev toggle), not Shopify Billing.
  if (useDevBillingBypass()) {
    return expireProIfNeeded(shop);
  }

  const response = await admin.graphql(
    `#graphql
      query CurrentAppSubscriptions {
        currentAppInstallation {
          activeSubscriptions {
            id
            name
            status
            test
            currentPeriodEnd
          }
        }
      }`,
  );
  const json = await response.json();
  const subscriptions =
    json.data?.currentAppInstallation?.activeSubscriptions || [];

  const pro = subscriptions.find(
    (sub: { name?: string; status?: string }) =>
      sub.name === PRO_PLAN_NAME && sub.status === "ACTIVE",
  );

  if (pro) {
    return upsertShopPlan({
      shop,
      plan: "pro",
      subscriptionId: pro.id,
      subscriptionStatus: "ACTIVE",
      proUntil: null,
    });
  }

  const billing = await expireProIfNeeded(shop);
  // Cancelled but still inside paid period — keep Pro until proUntil.
  if (
    billing.plan === "pro" &&
    billing.proUntil &&
    billing.proUntil.getTime() > Date.now()
  ) {
    return upsertShopPlan({
      shop,
      plan: "pro",
      subscriptionId: billing.subscriptionId,
      subscriptionStatus:
        billing.subscriptionStatus === "PENDING"
          ? "PENDING"
          : billing.subscriptionStatus || "CANCELLED",
      proUntil: billing.proUntil,
    });
  }

  return upsertShopPlan({
    shop,
    plan: "free",
    subscriptionId: billing.subscriptionId,
    subscriptionStatus:
      billing.subscriptionStatus === "PENDING"
        ? "PENDING"
        : billing.subscriptionStatus || "INACTIVE",
    proUntil: null,
  });
}

/** Local-only Free/Pro switch (requires BILLING_DEV_BYPASS=1, never in production). */
export async function setDevPlan(shop: string, plan: ShopPlanId) {
  if (!useDevBillingBypass()) {
    throw new Error("Dev plan switch is only available with BILLING_DEV_BYPASS=1");
  }
  const next = plan === "pro" ? "pro" : "free";
  return upsertShopPlan({
    shop,
    plan: next,
    subscriptionId:
      next === "pro" ? `gid://shopify/AppSubscription/dev-${shop}` : null,
    subscriptionStatus: next === "pro" ? "ACTIVE" : "INACTIVE",
    proUntil: null,
  });
}

export async function applySubscriptionWebhook(input: {
  shop: string;
  subscriptionId?: string | null;
  status?: string | null;
  currentPeriodEnd?: string | Date | null;
}) {
  const status = (input.status || "").toUpperCase();
  const isActive = status === "ACTIVE";
  const isCancelled = status === "CANCELLED" || status === "CANCELED";

  if (isActive) {
    await upsertShopPlan({
      shop: input.shop,
      plan: "pro",
      subscriptionId: input.subscriptionId || null,
      subscriptionStatus: status,
      proUntil: null,
    });
    return;
  }

  const existing = await getShopBilling(input.shop);
  let proUntil: Date | null = existing.proUntil;

  if (input.currentPeriodEnd) {
    const parsed = new Date(input.currentPeriodEnd);
    if (!Number.isNaN(parsed.getTime())) {
      proUntil = parsed;
    }
  }

  // Merchant cancelled: keep Pro until paid period ends.
  if (isCancelled && proUntil && proUntil.getTime() > Date.now()) {
    await upsertShopPlan({
      shop: input.shop,
      plan: "pro",
      subscriptionId: input.subscriptionId || existing.subscriptionId,
      subscriptionStatus: "CANCELLED",
      proUntil,
    });
    return;
  }

  if (isCancelled && !proUntil) {
    // Webhook without period end and no local proUntil yet — keep Pro for 30 days.
    proUntil = new Date();
    proUntil.setUTCDate(proUntil.getUTCDate() + 30);
    await upsertShopPlan({
      shop: input.shop,
      plan: "pro",
      subscriptionId: input.subscriptionId || existing.subscriptionId,
      subscriptionStatus: "CANCELLED",
      proUntil,
    });
    return;
  }

  await upsertShopPlan({
    shop: input.shop,
    plan: "free",
    subscriptionId: input.subscriptionId || existing.subscriptionId,
    subscriptionStatus: status || null,
    proUntil: null,
  });
}

export async function clearShopBillingData(shop: string) {
  await prisma.shopPlan.deleteMany({ where: { shop } });
  await prisma.aiUsageDaily.deleteMany({ where: { shop } });
}

export function planSummary(access: AiAccess) {
  if (access.plan === "pro") {
    const cancelNote =
      access.cancelPending && access.proUntil
        ? `Cancelled — Pro stays until ${formatProUntilLabel(new Date(access.proUntil))}, then Free.`
        : null;
    return {
      name: "Pro",
      priceLabel: `$${PRO_PRICE}/mo`,
      usageLabel: cancelNote || "Unlimited AI actions",
      cancelPending: access.cancelPending,
      proUntil: access.proUntil,
      features: [
        "Unlimited AI generations",
        "Bulk optimize products & collections",
        "Product Optimize, Translate, SEO tools",
        "Image Optimizer & Collections",
      ],
    };
  }

  return {
    name: "Free",
    priceLabel: "$0",
    usageLabel: `${access.used}/${access.limit ?? FREE_DAILY_AI_LIMIT} AI actions today`,
    cancelPending: false,
    proUntil: null as string | null,
    features: [
      `${FREE_DAILY_AI_LIMIT} AI actions per day`,
      "Browse products & collections",
      "Schema JSON-LD (unlimited)",
      "Bulk optimize requires Pro",
    ],
  };
}
