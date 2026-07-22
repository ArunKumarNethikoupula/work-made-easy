import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guard';
import { getOrderRepository, getHostServiceRepository, getHostingChargeRepository, getBookingRepository } from '@/lib/db';
import { getServiceById } from '@/lib/mock/services';

// GET /api/hosts/dashboard — host-scoped earnings summary (contracts/hosts-api.md)
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });
  if (user.role !== 'host') {
    return NextResponse.json({ error: 'FORBIDDEN', message: 'Host account required.' }, { status: 403 });
  }

  const [orderRepo, hostServiceRepo, chargeRepo, bookingRepo] = await Promise.all([
    getOrderRepository(),
    getHostServiceRepository(),
    getHostingChargeRepository(),
    getBookingRepository(),
  ]);

  const [orders, offerings, charges] = await Promise.all([
    orderRepo.listByHost(user.userId),
    hostServiceRepo.listByHost(user.userId),
    chargeRepo.listByHost(user.userId),
  ]);

  const orderRows = await Promise.all(
    orders.map(async (o) => {
      const booking = await bookingRepo.findById(o.bookingId);
      const service = booking ? getServiceById(booking.serviceId) : undefined;
      return {
        orderId: o.orderId,
        service: service ? { id: service.id, name: service.name } : undefined,
        scheduledDate: booking?.scheduledDate,
        totalAmount: o.totalAmount,
        platformFee: o.platformFee,
        hostPayout: o.hostPayout,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        createdAt: o.createdAt,
      };
    }),
  );

  const grossSales = orders.reduce((s, o) => s + o.totalAmount, 0);
  const platformFees = orders.reduce((s, o) => s + o.platformFee, 0);
  const netPayout = orders.reduce((s, o) => s + o.hostPayout, 0);

  return NextResponse.json(
    {
      summary: {
        activeOfferings: offerings.filter((o) => o.active).length,
        ordersReceived: orders.length,
        grossSales,
        platformFees,
        netPayout,
      },
      orders: orderRows,
      hostingCharges: charges.map((c) => ({
        chargeId: c.chargeId,
        amount: c.amount,
        currency: c.currency,
        periodStart: c.periodStart,
        periodEnd: c.periodEnd,
        status: c.status,
      })),
    },
    { status: 200 },
  );
}
