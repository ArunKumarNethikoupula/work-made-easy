import { SERVICES } from './services';

/** Default password for all seeded demo host accounts (demo only). */
export const SEED_HOST_PASSWORD = 'hostpass123';

export interface SeedHost {
  key: string;
  name: string;
  email: string;
  /** Per-host price multiplier applied to each service's indicative mock price. */
  priceMultiplier: number;
}

export const SEED_HOSTS: SeedHost[] = [
  { key: 'sparkleclean', name: 'SparkleClean Co.', email: 'ops@sparkleclean.demo', priceMultiplier: 1.0 },
  { key: 'fixitpros', name: 'FixIt Pros', email: 'team@fixitpros.demo', priceMultiplier: 1.1 },
  { key: 'homeglow', name: 'HomeGlow Services', email: 'hello@homeglow.demo', priceMultiplier: 0.95 },
  { key: 'brightnest', name: 'BrightNest', email: 'care@brightnest.demo', priceMultiplier: 1.05 },
  { key: 'trustyhands', name: 'TrustyHands', email: 'support@trustyhands.demo', priceMultiplier: 0.9 },
];

export interface SeedOffering {
  hostKey: string;
  serviceId: string;
  price: number;
}

/**
 * Assigns every one of the 50 services to at least one seeded host (round-robin),
 * with a handful of services offered by a second host for a multi-host demo.
 * Guarantees full catalog coverage so every service is bookable (FR-048).
 */
export function buildSeedOfferings(): SeedOffering[] {
  const offerings: SeedOffering[] = [];
  SERVICES.forEach((service, i) => {
    const primary = SEED_HOSTS[i % SEED_HOSTS.length];
    offerings.push({
      hostKey: primary.key,
      serviceId: service.id,
      price: Math.max(1, Math.round(service.price * primary.priceMultiplier)),
    });
    // Every 5th service gets a second host offering (cheaper) for variety.
    if (i % 5 === 0) {
      const secondary = SEED_HOSTS[(i + 2) % SEED_HOSTS.length];
      offerings.push({
        hostKey: secondary.key,
        serviceId: service.id,
        price: Math.max(1, Math.round(service.price * secondary.priceMultiplier)),
      });
    }
  });
  return offerings;
}
