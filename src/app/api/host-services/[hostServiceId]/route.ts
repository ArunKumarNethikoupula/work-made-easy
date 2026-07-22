import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guard';
import { getHostServiceRepository } from '@/lib/db';
import { getServiceById } from '@/lib/mock/services';
import { validatePrice } from '@/lib/validation/hostService';
import { logger } from '@/lib/logger';

async function ownedOffering(hostServiceId: number) {
  const repo = await getHostServiceRepository();
  const offering = await repo.findById(hostServiceId);
  return { repo, offering };
}

// PATCH /api/host-services/[hostServiceId] — reprice / toggle active (host-owned)
export async function PATCH(
  request: Request,
  { params }: { params: { hostServiceId: string } },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  if (user.role !== 'host') {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Host account required.' }, { status: 403 });
  }

  const id = Number(params.hostServiceId);
  const { repo, offering } = await ownedOffering(id);
  if (!offering) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  if (offering.hostId !== user.userId) {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'You cannot modify this offering.' }, { status: 403 });
  }

  let body: { price?: number; active?: boolean };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'VALIDATION_ERROR', fields: { body: 'Invalid JSON body.' } }, { status: 400 });
  }

  if (body.price !== undefined) {
    const check = validatePrice(body.price);
    if (!check.valid) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', fields: check.fields }, { status: 400 });
    }
  }

  const updated = await repo.update(id, { price: body.price, active: body.active });
  logger.info('host_service.updated', { hostId: user.userId, hostServiceId: id });
  return NextResponse.json(
    {
      offering: {
        hostServiceId: updated.hostServiceId,
        serviceId: updated.serviceId,
        serviceName: getServiceById(updated.serviceId)?.name ?? updated.serviceId,
        price: updated.price,
        active: updated.active,
      },
    },
    { status: 200 },
  );
}

// DELETE /api/host-services/[hostServiceId] — deactivate the host's offering
export async function DELETE(
  _request: Request,
  { params }: { params: { hostServiceId: string } },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  if (user.role !== 'host') {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Host account required.' }, { status: 403 });
  }

  const id = Number(params.hostServiceId);
  const { repo, offering } = await ownedOffering(id);
  if (!offering) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  if (offering.hostId !== user.userId) {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'You cannot modify this offering.' }, { status: 403 });
  }

  await repo.remove(id);
  logger.info('host_service.removed', { hostId: user.userId, hostServiceId: id });
  return NextResponse.json({ ok: true }, { status: 200 });
}
