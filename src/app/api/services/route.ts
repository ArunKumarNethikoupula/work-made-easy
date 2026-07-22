import { NextResponse } from 'next/server';
import { CATEGORIES, filterServices } from '@/lib/mock/services';
import { getHostServiceRepository } from '@/lib/db';
import { ensureSeedHosts } from '@/lib/db/seed';
import { buildFromPriceMap, fromPrice } from '@/lib/catalog/pricing';

// GET /api/services?category=&q=  — returns the mocked catalog (contracts/services-api.md)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') ?? undefined;
  const q = searchParams.get('q') ?? undefined;

  const services = filterServices({ category, q });

  // Ensure demo hosts exist and surface the "from £X" host pricing (FR-044/FR-048).
  await ensureSeedHosts();
  const offerings = await (await getHostServiceRepository()).listAllActive();
  const priceMap = buildFromPriceMap(offerings);

  return NextResponse.json({
    categories: CATEGORIES,
    services: services.map((s) => ({ ...s, fromPrice: fromPrice(s, priceMap) })),
    total: services.length,
  });
}
