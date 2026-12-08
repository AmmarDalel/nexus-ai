export const PLANS = ['STARTER', 'GROWTH', 'BUSINESS'] as const;
export type Plan = (typeof PLANS)[number];

export const PLAN_META: Record<
  Plan,
  { label: string; priceCents: number; seats: number; aiConversations: number }
> = {
  STARTER: { label: 'Starter', priceCents: 2900, seats: 3, aiConversations: 1_000 },
  GROWTH: { label: 'Growth', priceCents: 9900, seats: 10, aiConversations: 5_000 },
  BUSINESS: { label: 'Business', priceCents: 29900, seats: 50, aiConversations: 25_000 },
};

export const TENANT_STATUSES = ['TRIAL', 'ACTIVE', 'PAST_DUE', 'SUSPENDED', 'DEACTIVATED'] as const;
export type TenantStatus = (typeof TENANT_STATUSES)[number];
