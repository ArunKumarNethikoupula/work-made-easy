import type { HostService, Service } from '@/lib/types';

/**
 * Builds a map of serviceId → lowest active host price from a list of offerings.
 */
export function buildFromPriceMap(offerings: HostService[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const o of offerings) {
    if (!o.active) continue;
    const current = map.get(o.serviceId);
    if (current === undefined || o.price < current) {
      map.set(o.serviceId, o.price);
    }
  }
  return map;
}

/**
 * The catalog "from £X" starting price for a service: the lowest active host
 * price, falling back to the service's indicative mock price when no host
 * offers it (FR-044).
 */
export function fromPrice(service: Service, priceMap: Map<string, number>): number {
  return priceMap.get(service.id) ?? service.price;
}
