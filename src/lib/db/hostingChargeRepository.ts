import type { HostingCharge } from '@/lib/types';

/**
 * Persistence boundary for host hosting charges (the £12 annual fee).
 * Swappable (Access primary, JSON fallback); idempotent per host per year.
 */
export interface HostingChargeRepository {
  init(): Promise<void>;
  listByHost(hostId: number): Promise<HostingCharge[]>;
  /** Record the current-year £12 charge for a host if not already present. */
  recordAnnualCharge(hostId: number): Promise<HostingCharge>;
}
