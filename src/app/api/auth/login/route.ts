import { NextResponse } from 'next/server';
import { validateLogin } from '@/lib/validation/auth';
import { verifyPassword } from '@/lib/auth/password';
import { setSessionCookie } from '@/lib/auth/session';
import { toSafeUser } from '@/lib/db/userRepository';
import { getUserRepository } from '@/lib/db';
import { logger } from '@/lib/logger';

// POST /api/auth/login — authenticate and set the session cookie (contracts/auth-api.md)
export async function POST(request: Request) {
  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', fields: { body: 'Invalid JSON body.' } },
      { status: 400 },
    );
  }

  const result = validateLogin(body);
  if (!result.valid) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', fields: result.fields }, { status: 400 });
  }

  const users = await getUserRepository();
  const user = await users.findByEmail((body.email as string).trim());

  // Generic error whether the email is unknown or the password is wrong (no enumeration).
  const invalid = NextResponse.json(
    { error: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' },
    { status: 401 },
  );

  if (!user) return invalid;
  const ok = await verifyPassword(body.password as string, user.passwordHash);
  if (!ok) return invalid;

  await setSessionCookie({ userId: user.userId, email: user.email, role: user.role });
  logger.info('auth.login', { userId: user.userId });
  return NextResponse.json({ user: toSafeUser(user) }, { status: 200 });
}
