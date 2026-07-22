import { NextResponse } from 'next/server';
import { getHostServiceRepository, getUserRepository } from '@/lib/db';
import { getServiceById } from '@/lib/mock/services';
import { ensureSeedHosts } from '@/lib/db/seed';

// GET /api/services/[serviceId]/offerings — active host offerings for a service
// (public; used by the host picker on the service detail page).
export async function GET(
  _request: Request,
  { params }: { params: { serviceId: string } },
) {
  const service = getServiceById(params.serviceId);
  if (!service) return NextResponse.json({ error: 'SERVICE_NOT_FOUND' }, { status: 404 });

  await ensureSeedHosts();

  const [hostServices, users] = await Promise.all([
    getHostServiceRepository(),
    getUserRepository(),
  ]);

  const offerings = await hostServices.listByService(service.id);
  const withHost = await Promise.all(
    offerings.map(async (o) => {
      const host = await users.findById(o.hostId);
      return {
        hostServiceId: o.hostServiceId,
        hostId: o.hostId,
        hostName: host?.name ?? 'Host',
        price: o.price,
      };
    }),
  );
  withHost.sort((a, b) => a.price - b.price);

  return NextResponse.json(
    { service: { id: service.id, name: service.name }, offerings: withHost },
    { status: 200 },
  );
}
