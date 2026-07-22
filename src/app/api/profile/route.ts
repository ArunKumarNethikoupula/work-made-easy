import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guard';
import { getUserRepository } from '@/lib/db';
import { toSafeUser, type ProfileUpdate } from '@/lib/db/userRepository';
import { validateProfile } from '@/lib/validation/profile';
import { logger } from '@/lib/logger';

// GET /api/profile — the session user's profile (contracts/profile-api.md)
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  return NextResponse.json(toSafeUser(user), { status: 200 });
}

// PATCH /api/profile — update the session user's profile
export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });

  let body: (ProfileUpdate & { address?: { line?: string; city?: string; postalCode?: string } }) | Record<string, unknown>;
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', fields: { body: 'Invalid JSON body.' } },
      { status: 400 },
    );
  }

  const b = body as Record<string, unknown>;
  const address = (b.address ?? {}) as Record<string, unknown>;
  const update: ProfileUpdate = {
    name: typeof b.name === 'string' ? b.name : undefined,
    phone: typeof b.phone === 'string' ? b.phone : undefined,
    addressLine: typeof b.addressLine === 'string'
      ? (b.addressLine as string)
      : typeof address.line === 'string'
        ? (address.line as string)
        : undefined,
    city: typeof b.city === 'string' ? b.city : typeof address.city === 'string' ? (address.city as string) : undefined,
    postalCode: typeof b.postalCode === 'string'
      ? (b.postalCode as string)
      : typeof address.postalCode === 'string'
        ? (address.postalCode as string)
        : undefined,
  };

  const result = validateProfile(update);
  if (!result.valid) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', fields: result.fields }, { status: 400 });
  }

  const users = await getUserRepository();
  const updated = await users.updateProfile(user.userId, update);
  logger.info('profile.updated', { userId: user.userId });
  return NextResponse.json({ user: toSafeUser(updated) }, { status: 200 });
}
