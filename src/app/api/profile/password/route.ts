import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guard';
import { getUserRepository } from '@/lib/db';
import { hashPassword, verifyPassword } from '@/lib/auth/password';
import { validateChangePassword } from '@/lib/validation/auth';
import { logger } from '@/lib/logger';

// POST /api/profile/password — change the session user's password (contracts/profile-api.md)
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });

  let body: { currentPassword?: string; newPassword?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', fields: { body: 'Invalid JSON body.' } },
      { status: 400 },
    );
  }

  const result = validateChangePassword(body);
  if (!result.valid) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', fields: result.fields }, { status: 400 });
  }

  const ok = await verifyPassword(body.currentPassword as string, user.passwordHash);
  if (!ok) {
    return NextResponse.json(
      { error: 'INVALID_CURRENT_PASSWORD', message: 'Your current password is incorrect.' },
      { status: 401 },
    );
  }

  const users = await getUserRepository();
  await users.updatePassword(user.userId, await hashPassword(body.newPassword as string));
  logger.info('profile.password_changed', { userId: user.userId });
  return NextResponse.json({ ok: true }, { status: 200 });
}
