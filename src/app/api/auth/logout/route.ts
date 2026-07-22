import { NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/auth/session';
import { logger } from '@/lib/logger';

// POST /api/auth/logout — clear the session cookie (contracts/auth-api.md)
export async function POST() {
  clearSessionCookie();
  logger.info('auth.logout', {});
  return NextResponse.json({ ok: true }, { status: 200 });
}
