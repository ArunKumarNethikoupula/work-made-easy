import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guard';
import { toSafeUser } from '@/lib/db/userRepository';

// GET /api/auth/me — return the current session user, or 401 (contracts/auth-api.md)
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  }
  return NextResponse.json({ user: toSafeUser(user) }, { status: 200 });
}
