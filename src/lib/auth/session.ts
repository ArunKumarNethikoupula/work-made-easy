import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'ahr_session';
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: number;
  email: string;
  role: 'customer' | 'host';
}

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length > 0) {
    return new TextEncoder().encode(secret);
  }
  // In production a real secret is mandatory; in dev/test fall back to a
  // deterministic placeholder so the app runs without a .env.local.
  if (process.env.NODE_ENV === 'production') {
    throw new Error('AUTH_SECRET is not configured');
  }
  return new TextEncoder().encode('dev-insecure-secret-do-not-use-in-production');
}

/** Sign a session JWT for the given user. */
export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ email: payload.email, role: payload.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(payload.userId))
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(getSecret());
}

/** Verify a session JWT and return its payload, or null when invalid/expired. */
export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    const userId = Number(payload.sub);
    const email = typeof payload.email === 'string' ? payload.email : '';
    const role = payload.role === 'host' ? 'host' : 'customer';
    if (!userId || Number.isNaN(userId)) return null;
    return { userId, email, role };
  } catch {
    return null;
  }
}

/** Set the session cookie (HttpOnly, SameSite=Lax, Secure in production). */
export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await signSession(payload);
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  });
}

/** Clear the session cookie. */
export function clearSessionCookie(): void {
  cookies().set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

/** Read and verify the current session from the request cookies. */
export async function getSession(): Promise<SessionPayload | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySession(token);
}
