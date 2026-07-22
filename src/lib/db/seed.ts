import { getUserRepository, getHostServiceRepository, getHostingChargeRepository } from './index';
import { hashPassword } from '@/lib/auth/password';
import { SEED_HOSTS, SEED_HOST_PASSWORD, buildSeedOfferings } from '@/lib/mock/hosts';
import { logger } from '@/lib/logger';

let seeded = false;

/**
 * Idempotently seeds ~5 demo host accounts and their offerings so the catalog
 * is fully bookable out of the box (FR-048). Safe to call repeatedly.
 */
export async function ensureSeedHosts(): Promise<void> {
  if (seeded) return;

  const users = await getUserRepository();
  const hostServices = await getHostServiceRepository();
  const charges = await getHostingChargeRepository();

  // If offerings already exist, assume seeding is done.
  const existing = await hostServices.listAllActive();
  if (existing.length > 0) {
    seeded = true;
    return;
  }

  const passwordHash = await hashPassword(SEED_HOST_PASSWORD);
  const hostIdByKey = new Map<string, number>();

  for (const host of SEED_HOSTS) {
    let user = await users.findByEmail(host.email);
    if (!user) {
      user = await users.createUser({
        role: 'host',
        name: host.name,
        email: host.email,
        passwordHash,
      });
      await charges.recordAnnualCharge(user.userId);
    }
    hostIdByKey.set(host.key, user.userId);
  }

  for (const offering of buildSeedOfferings()) {
    const hostId = hostIdByKey.get(offering.hostKey);
    if (!hostId) continue;
    if (await hostServices.existsForHostService(hostId, offering.serviceId)) continue;
    await hostServices.create({ hostId, serviceId: offering.serviceId, price: offering.price });
  }

  seeded = true;
  logger.info('seed.hosts_ready', { hosts: SEED_HOSTS.length });
}
