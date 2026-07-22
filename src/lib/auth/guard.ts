import type { User } from '@/lib/types';
import { getSession } from './session';
import { getUserRepository } from '@/lib/db';

/**
 * Returns the authenticated user for the current request, or null when there is
 * no valid session. Server-side only (reads the session cookie).
 */
export async function getCurrentUser(): Promise<User | null> {
  const session = await getSession();
  if (!session) return null;
  const users = await getUserRepository();
  return users.findById(session.userId);
}

/** Returns the current user only if they have the given role, else null. */
export async function getCurrentUserWithRole(
  role: 'customer' | 'host',
): Promise<User | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== role) return null;
  return user;
}

/** Convenience guards for role-scoped endpoints. */
export async function getCurrentHost(): Promise<User | null> {
  return getCurrentUserWithRole('host');
}

export async function getCurrentCustomer(): Promise<User | null> {
  return getCurrentUserWithRole('customer');
}
