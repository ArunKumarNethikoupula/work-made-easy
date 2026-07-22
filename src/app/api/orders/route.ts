import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guard';
import { getBookingRepository, getOrderRepository, getHostServiceRepository } from '@/lib/db';
import { getServiceById } from '@/lib/mock/services';
import { validatePaymentMethod } from '@/lib/validation/payment';
import { validateCard, simulateCharge } from '@/lib/payment/paymentService';
import { computeSplit } from '@/lib/payment/constants';
import type { PaymentMethod } from '@/lib/types';
import { logger } from '@/lib/logger';

// GET /api/orders — the session user's orders (contracts/orders-api.md)
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });

  const [orderRepo, bookingRepo] = await Promise.all([
    getOrderRepository(),
    getBookingRepository(),
  ]);
  const list = await orderRepo.listByUser(user.userId);

  const orders = await Promise.all(
    list.map(async (o) => {
      const booking = await bookingRepo.findById(o.bookingId);
      const service = booking ? getServiceById(booking.serviceId) : undefined;
      return {
        orderId: o.orderId,
        service: service ? { id: service.id, name: service.name } : undefined,
        scheduledDate: booking?.scheduledDate,
        timeSlot: booking?.timeSlot,
        status: booking?.status,
        totalAmount: o.totalAmount,
        amountPaid: o.amountPaid,
        balanceDue: o.balanceDue,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        createdAt: o.createdAt,
      };
    }),
  );

  return NextResponse.json({ orders }, { status: 200 });
}

// POST /api/orders — simulate payment, create the order, confirm the booking
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });

  let body: {
    bookingId?: number;
    paymentMethod?: PaymentMethod;
    card?: { number?: string; expiry?: string; cvv?: string; name?: string };
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', fields: { body: 'Invalid JSON body.' } },
      { status: 400 },
    );
  }

  const methodCheck = validatePaymentMethod(body.paymentMethod);
  if (!methodCheck.valid) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', fields: methodCheck.fields }, { status: 400 });
  }
  const method = body.paymentMethod as PaymentMethod;

  const bookingId = Number(body.bookingId);
  if (!bookingId || Number.isNaN(bookingId)) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', fields: { bookingId: 'A booking is required.' } },
      { status: 400 },
    );
  }

  const bookings = await getBookingRepository();
  const booking = await bookings.findById(bookingId);
  if (!booking) {
    return NextResponse.json({ error: 'NOT_FOUND', message: 'Booking not found.' }, { status: 404 });
  }
  if (booking.userId !== user.userId) {
    return NextResponse.json(
      { error: 'FORBIDDEN', message: 'You cannot pay for this booking.' },
      { status: 403 },
    );
  }

  const orders = await getOrderRepository();
  if (await orders.findByBookingId(bookingId)) {
    return NextResponse.json(
      { error: 'ALREADY_PAID', message: 'This booking already has an order.' },
      { status: 409 },
    );
  }

  // Card details are validated for both methods (COD charges the £5 fee via card).
  const cardCheck = validateCard(body.card);
  if (!cardCheck.valid) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', fields: cardCheck.fields }, { status: 400 });
  }

  const service = getServiceById(booking.serviceId);

  // Total comes from the chosen host offering when present, else the mock price.
  let total = service ? service.price : 0;
  let hostId: number | undefined;
  let hostServiceId: number | undefined;
  if (booking.hostServiceId) {
    const hostServices = await getHostServiceRepository();
    const offering = await hostServices.findById(booking.hostServiceId);
    if (offering) {
      total = offering.price;
      hostId = offering.hostId;
      hostServiceId = offering.hostServiceId;
    }
  }

  const charge = simulateCharge(method, total, cardCheck.last4);
  const { platformFee, hostPayout } = computeSplit(total);

  try {
    const order = await orders.createOrder({
      userId: user.userId,
      bookingId,
      hostId,
      hostServiceId,
      paymentMethod: charge.paymentMethod,
      totalAmount: charge.totalAmount,
      amountPaid: charge.amountPaid,
      balanceDue: charge.balanceDue,
      platformFee,
      hostPayout,
      paymentStatus: charge.paymentStatus,
      cardLast4: charge.cardLast4,
    });
    await bookings.updateStatus(bookingId, 'confirmed');

    logger.info('order.created', {
      orderId: order.orderId,
      bookingId,
      userId: user.userId,
      hostId,
      method: order.paymentMethod,
      paymentStatus: order.paymentStatus,
    });

    return NextResponse.json(
      {
        order: {
          orderId: order.orderId,
          bookingId: order.bookingId,
          hostId: order.hostId ?? null,
          paymentMethod: order.paymentMethod,
          currency: order.currency,
          totalAmount: order.totalAmount,
          amountPaid: order.amountPaid,
          balanceDue: order.balanceDue,
          platformFee: order.platformFee,
          hostPayout: order.hostPayout,
          paymentStatus: order.paymentStatus,
          cardLast4: order.cardLast4 ?? null,
          createdAt: order.createdAt,
        },
        booking: { bookingId, status: 'confirmed' },
        service: service ? { id: service.id, name: service.name } : null,
      },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof Error && err.message === 'ALREADY_PAID') {
      return NextResponse.json(
        { error: 'ALREADY_PAID', message: 'This booking already has an order.' },
        { status: 409 },
      );
    }
    logger.error('order.persist_failed', { reason: err instanceof Error ? err.message : 'unknown' });
    return NextResponse.json(
      { error: 'ORDER_PERSIST_FAILED', message: 'Could not complete payment. Try again.' },
      { status: 500 },
    );
  }
}
