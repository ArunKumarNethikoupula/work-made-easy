// Payment & marketplace constants — see specs/001-home-services-website/research.md §12/§16.

export const CURRENCY = 'GBP' as const;

/** Fixed, non-refundable slot-blocking fee charged up front for Cash on Delivery (£). */
export const SLOT_BLOCKING_FEE = 5;

/** Platform commission taken from each order total (percent). */
export const PLATFORM_COMMISSION_PCT = 10;

/** Fixed annual hosting fee charged to each host (£). */
export const ANNUAL_HOSTING_FEE = 12;

/**
 * Server-side commission split. The fee is rounded and the payout is the
 * remainder, guaranteeing `platformFee + hostPayout === total`.
 */
export function computeSplit(total: number): { platformFee: number; hostPayout: number } {
  const safe = Math.max(0, Math.round(total * 100) / 100);
  const platformFee = Math.round(safe * (PLATFORM_COMMISSION_PCT / 100) * 100) / 100;
  const hostPayout = Math.round((safe - platformFee) * 100) / 100;
  return { platformFee, hostPayout };
}
