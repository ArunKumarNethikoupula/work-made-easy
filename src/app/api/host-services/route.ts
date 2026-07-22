import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guard';
import { getHostServiceRepository } from '@/lib/db';
import { getServiceById } from '@/lib/mock/services';
import { validateHostService } from '@/lib/validation/hostService';
import { logger } from '@/lib/logger';

// GET /api/host-services — the session host's offerings (contracts/host-services-api.md)
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  if (user.role !== 'host') {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Host account required.' }, { status: 403 });
  }

  const repo = await getHostServiceRepository();
  const offerings = await repo.listByHost(user.userId);
  return NextResponse.json(
    {
      offerings: offerings.map((o) => ({
        hostServiceId: o.hostServiceId,
        serviceId: o.serviceId,
        serviceName: getServiceById(o.serviceId)?.name ?? o.serviceId,
        price: o.price,
        active: o.active,
      })),
    },
    { status: 200 },
  );
}

// POST /api/host-services — add an offering for the session host
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  if (user.role !== 'host') {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Host account required.' }, { status: 403 });
  }

  let body: { serviceId?: string; price?: number };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'VALIDATION_ERROR', fields: { body: 'Invalid JSON body.' } }, { status: 400 });
  }

  const result = validateHostService(body);
  if (!result.valid) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', fields: result.fields }, { status: 400 });
  }

  const repo = await getHostServiceRepository();
  try {
    const offering = await repo.create({
      hostId: user.userId,
      serviceId: body.serviceId as string,
      price: body.price as number,
    });
    logger.info('host_service.added', { hostId: user.userId, hostServiceId: offering.hostServiceId });
    return NextResponse.json(
      {
        offering: {
          hostServiceId: offering.hostServiceId,
          serviceId: offering.serviceId,
          serviceName: getServiceById(offering.serviceId)?.name ?? offering.serviceId,
          price: offering.price,
          active: offering.active,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof Error && err.message === 'DUPLICATE_OFFERING') {
      return NextResponse.json(
        { error: 'DUPLICATE_OFFERING', message: 'You already offer this service — edit its price instead.' },
        { status: 409 },
      );
    }
    logger.error('host_service.add_failed', { reason: err instanceof Error ? err.message : 'unknown' });
    return NextResponse.json({ error: 'HOST_SERVICE_FAILED', message: 'Could not add the service.' }, { status: 500 });
  }
}
