import { describe, it, expect } from 'vitest';
import { GET } from '@/app/api/services/route';

function makeRequest(url: string): Request {
  return new Request(`http://localhost${url}`);
}

describe('GET /api/services', () => {
  it('returns all 50 services and categories with no filters', async () => {
    const res = await GET(makeRequest('/api/services'));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.total).toBe(50);
    expect(body.services).toHaveLength(50);
    expect(body.categories).toHaveLength(5);
  });

  it('filters by category', async () => {
    const res = await GET(makeRequest('/api/services?category=cleaning-pest-control'));
    const body = await res.json();
    expect(body.services.length).toBeGreaterThan(0);
    expect(
      body.services.every((s: { categoryId: string }) => s.categoryId === 'cleaning-pest-control'),
    ).toBe(true);
  });

  it('filters by search query', async () => {
    const res = await GET(makeRequest('/api/services?q=deep'));
    const body = await res.json();
    expect(body.services.length).toBeGreaterThan(0);
    expect(
      body.services.some((s: { name: string }) => /deep/i.test(s.name)),
    ).toBe(true);
  });

  it('returns an empty list for no matches', async () => {
    const res = await GET(makeRequest('/api/services?q=zzzznomatch'));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.total).toBe(0);
    expect(body.services).toHaveLength(0);
  });
});
