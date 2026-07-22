import type { BookingRepository } from './repository';
import type { UserRepository } from './userRepository';
import type { OrderRepository } from './orderRepository';
import type { HostServiceRepository } from './hostServiceRepository';
import type { HostingChargeRepository } from './hostingChargeRepository';
import { JsonBookingRepository } from './jsonStore';
import { JsonUserRepository } from './jsonUserStore';
import { JsonOrderRepository } from './jsonOrderStore';
import { JsonHostServiceRepository } from './jsonHostServiceStore';
import { JsonHostingChargeRepository } from './jsonHostingChargeStore';
import { logger } from '@/lib/logger';

let cached: BookingRepository | null = null;
let cachedUsers: UserRepository | null = null;
let cachedOrders: OrderRepository | null = null;
let cachedHostServices: HostServiceRepository | null = null;
let cachedHostingCharges: HostingChargeRepository | null = null;

/**
 * Selects the booking persistence implementation.
 * - Microsoft Access (node-adodb / ACE OLEDB) when ACCESS_DB_PATH is set on Windows
 *   and the native module can be loaded.
 * - JSON file store otherwise (dev/test / non-Windows).
 * The store is swappable behind the BookingRepository interface.
 */
export async function getBookingRepository(): Promise<BookingRepository> {
  if (cached) return cached;

  const dbPath = process.env.ACCESS_DB_PATH;
  const isWindows = process.platform === 'win32';

  if (dbPath && isWindows) {
    try {
      const { AccessBookingRepository } = await import('./access');
      const repo = new AccessBookingRepository(dbPath);
      await repo.init();
      logger.info('repository.selected', { store: 'access' });
      cached = repo;
      return repo;
    } catch (err) {
      logger.warn('repository.access_unavailable_falling_back', {
        reason: err instanceof Error ? err.message : 'unknown',
      });
    }
  }

  const fallback = new JsonBookingRepository();
  await fallback.init();
  logger.info('repository.selected', { store: 'json-fallback' });
  cached = fallback;
  return fallback;
}

/**
 * Selects the user persistence implementation (Access on Windows when
 * ACCESS_DB_PATH is set, else JSON fallback). Store is swappable.
 */
export async function getUserRepository(): Promise<UserRepository> {
  if (cachedUsers) return cachedUsers;

  const dbPath = process.env.ACCESS_DB_PATH;
  if (dbPath && process.platform === 'win32') {
    try {
      const { AccessUserRepository } = await import('./accessUserStore');
      const repo = new AccessUserRepository(dbPath);
      await repo.init();
      logger.info('user_repository.selected', { store: 'access' });
      cachedUsers = repo;
      return repo;
    } catch (err) {
      logger.warn('user_repository.access_unavailable_falling_back', {
        reason: err instanceof Error ? err.message : 'unknown',
      });
    }
  }

  const fallback = new JsonUserRepository();
  await fallback.init();
  logger.info('user_repository.selected', { store: 'json-fallback' });
  cachedUsers = fallback;
  return fallback;
}

/**
 * Selects the order persistence implementation (Access on Windows when
 * ACCESS_DB_PATH is set, else JSON fallback). Store is swappable.
 */
export async function getOrderRepository(): Promise<OrderRepository> {
  if (cachedOrders) return cachedOrders;

  const dbPath = process.env.ACCESS_DB_PATH;
  if (dbPath && process.platform === 'win32') {
    try {
      const { AccessOrderRepository } = await import('./accessOrderStore');
      const repo = new AccessOrderRepository(dbPath);
      await repo.init();
      logger.info('order_repository.selected', { store: 'access' });
      cachedOrders = repo;
      return repo;
    } catch (err) {
      logger.warn('order_repository.access_unavailable_falling_back', {
        reason: err instanceof Error ? err.message : 'unknown',
      });
    }
  }

  const fallback = new JsonOrderRepository();
  await fallback.init();
  logger.info('order_repository.selected', { store: 'json-fallback' });
  cachedOrders = fallback;
  return fallback;
}

/** Host service (offering) repository — Access on Windows, else JSON fallback. */
export async function getHostServiceRepository(): Promise<HostServiceRepository> {
  if (cachedHostServices) return cachedHostServices;

  const dbPath = process.env.ACCESS_DB_PATH;
  if (dbPath && process.platform === 'win32') {
    try {
      const { AccessHostServiceRepository } = await import('./accessHostServiceStore');
      const repo = new AccessHostServiceRepository(dbPath);
      await repo.init();
      logger.info('host_service_repository.selected', { store: 'access' });
      cachedHostServices = repo;
      return repo;
    } catch (err) {
      logger.warn('host_service_repository.access_unavailable_falling_back', {
        reason: err instanceof Error ? err.message : 'unknown',
      });
    }
  }

  const fallback = new JsonHostServiceRepository();
  await fallback.init();
  logger.info('host_service_repository.selected', { store: 'json-fallback' });
  cachedHostServices = fallback;
  return fallback;
}

/** Hosting charge repository — Access on Windows, else JSON fallback. */
export async function getHostingChargeRepository(): Promise<HostingChargeRepository> {
  if (cachedHostingCharges) return cachedHostingCharges;

  const dbPath = process.env.ACCESS_DB_PATH;
  if (dbPath && process.platform === 'win32') {
    try {
      const { AccessHostingChargeRepository } = await import('./accessHostingChargeStore');
      const repo = new AccessHostingChargeRepository(dbPath);
      await repo.init();
      logger.info('hosting_charge_repository.selected', { store: 'access' });
      cachedHostingCharges = repo;
      return repo;
    } catch (err) {
      logger.warn('hosting_charge_repository.access_unavailable_falling_back', {
        reason: err instanceof Error ? err.message : 'unknown',
      });
    }
  }

  const fallback = new JsonHostingChargeRepository();
  await fallback.init();
  logger.info('hosting_charge_repository.selected', { store: 'json-fallback' });
  cachedHostingCharges = fallback;
  return fallback;
}
