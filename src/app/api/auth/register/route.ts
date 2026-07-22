import { NextResponse } from 'next/server';
import { validateRegister } from '@/lib/validation/auth';
import { hashPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/session';
import { toSafeUser } from '@/lib/db/userRepository';
import { getUserRepository, getHostingChargeRepository } from '@/lib/db';
import { logger } from '@/lib/logger';
import type { UserRole } from '@/lib/types';

// POST /api/auth/register — create an account and sign in (contracts/auth-api.md)
export async function POST(request: Request) {
  let body: { name?: string; email?: string; password?: string; role?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', fields: { body: 'Invalid JSON body.' } },
      { status: 400 },
    );
  }

  const result = validateRegister(body);
  if (!result.valid) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', fields: result.fields }, { status: 400 });
  }

  const role: UserRole = body.role === 'host' ? 'host' : 'customer';
  const users = await getUserRepository();
  const email = (body.email as string).trim();

  if (await users.findByEmail(email)) {
    return NextResponse.json(
      { error: 'EMAIL_TAKEN', message: 'An account with this email already exists.' },
      { status: 409 },
    );
  }

  try {
    const passwordHash = await hashPassword(body.password as string);
    const user = await users.createUser({ role, name: (body.name as string).trim(), email, passwordHash });
    await setSessionCookie({ userId: user.userId, email: user.email, role: user.role });

    // Hosts incur a £12 hosting charge for the first year on registration (FR-042).
    if (role === 'host') {
      const charges = await getHostingChargeRepository();
      await charges.recordAnnualCharge(user.userId);
    }

    logger.info('auth.register', { userId: user.userId, role });
    return NextResponse.json({ user: toSafeUser(user) }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === 'EMAIL_TAKEN') {
      return NextResponse.json(
        { error: 'EMAIL_TAKEN', message: 'An account with this email already exists.' },
        { status: 409 },
      );
    }
    logger.error('auth.register_failed', { reason: err instanceof Error ? err.message : 'unknown' });
    return NextResponse.json(
      { error: 'REGISTER_FAILED', message: 'Could not create the account. Try again.' },
      { status: 500 },
    );
  }
}
