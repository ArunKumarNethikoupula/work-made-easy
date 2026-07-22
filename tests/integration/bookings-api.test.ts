import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

// The bookings route is auth-gated; mock the session guard.
vi.mock('@/lib/auth/guard', () => ({ getCurrentUser: vi.fn() }));
import { getCurrentUser } from '@/lib/auth/guard';

const testUser = {
  userId: 1,
  name: 'Test User',
  email: 'test@example.com',
  passwordHash: 'x',
  createdAt: new Date().toISOString(),
};

// Force the JSON fallback store into a temp dir so tests never touch Access.
const tmpDir = path.join(os.tmpdir(), 'ahr-bookings-test');

beforeEach(async () => {
  vi.resetModules();
  delete process.env.ACCESS_DB_PATH;
  (getCurrentUser as unknown as ReturnType<typeof vi.fn>).mockResolvedValue(testUser);
  await fs.rm(tmpDir, { recursive: true, force: true });
  await fs.mkdir(tmpDir, { recursive: true });
  vi.spyOn(process, 'cwd').mockReturnValue(tmpDir);
});

afterEach(async () => {
  vi.restoreAllMocks();
  await fs.rm(tmpDir, { recursive: true, force: true });
});

function makeRequest(body: unknown): Request {
  return new Request('http://localhost/api/bookings', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function futureDate(days = 3): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const validBody = {
  serviceId: 'ac-service-repair',
  scheduledDate: futureDate(),
  timeSlot: '10:00-12:00',
  addressLine: '5 King Street',
  city: 'Leeds',
  postalCode: 'LS1 1AA',
  contactName: 'Sam Patel',
  contactPhone: '+44 7700 900456',
  contactEmail: 'sam@example.com',
};

describe('POST /api/bookings', () => {
  it('creates a booking and returns 201 with a confirmation payload', async () => {
    const { POST } = await import('@/app/api/bookings/route');
    const res = await POST(makeRequest(validBody));
    const body = await res.json();

    expect(res.status).toBe(201);
    expect(body.bookingId).toBeGreaterThan(0);
    expect(body.status).toBe('requested');
    expect(body.service).toEqual({ id: 'ac-service-repair', name: 'AC Service & Repair' });
    expect(body.timeSlot).toBe('10:00-12:00');
  });

  it('returns 400 with field errors for invalid input', async () => {
    const { POST } = await import('@/app/api/bookings/route');
    const res = await POST(makeRequest({ ...validBody, scheduledDate: '2000-01-01', contactPhone: '' }));
    const body = await res.json();

    expect(res.status).toBe(400);
    expect(body.error).toBe('VALIDATION_ERROR');
    expect(body.fields.scheduledDate).toBeTruthy();
    expect(body.fields.contactPhone).toBeTruthy();
  });

  it('returns 404 for an unknown service', async () => {
    const { POST } = await import('@/app/api/bookings/route');
    const res = await POST(makeRequest({ ...validBody, serviceId: 'no-such-service' }));
    const body = await res.json();

    expect(res.status).toBe(404);
    expect(body.error).toBe('SERVICE_NOT_FOUND');
  });

  it('returns 401 when unauthenticated', async () => {
    (getCurrentUser as unknown as ReturnType<typeof vi.fn>).mockResolvedValueOnce(null);
    const { POST } = await import('@/app/api/bookings/route');
    const res = await POST(makeRequest(validBody));
    const body = await res.json();

    expect(res.status).toBe(401);
    expect(body.error).toBe('UNAUTHENTICATED');
  });
});
