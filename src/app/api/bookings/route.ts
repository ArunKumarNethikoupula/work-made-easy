import { NextResponse } from 'next/server';
import type { BookingInput } from '@/lib/types';
import { validateBooking } from '@/lib/validation/booking';
import { getServiceById } from '@/lib/mock/services';
import { getBookingRepository } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth/guard';
import { logger } from '@/lib/logger';

// POST /api/bookings — create a booking for the authenticated user (contracts/bookings-api.md)
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: 'UNAUTHENTICATED', message: 'Please sign in to book a service.' },
      { status: 401 },
    );
  }

  let body: Partial<BookingInput>;
  try {
    body = (await request.json()) as Partial<BookingInput>;
  } catch {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', fields: { body: 'Invalid JSON body.' } },
      { status: 400 },
    );
  }

  const result = validateBooking(body);

  if (!result.valid) {
    return NextResponse.json(
      { error: 'VALIDATION_ERROR', fields: result.fields },
      { status: 400 },
    );
  }

  const service = getServiceById(body.serviceId as string);
  if (!service) {
    return NextResponse.json(
      { error: 'SERVICE_NOT_FOUND', message: 'The selected service does not exist.' },
      { status: 404 },
    );
  }

  const input = body as BookingInput;

  try {
    const repo = await getBookingRepository();
    const booking = await repo.createBooking({
      ...input,
      userId: user.userId,
      serviceName: service.name,
      status: 'requested',
    });

    logger.info('booking.created', {
      bookingId: booking.bookingId,
      userId: user.userId,
      serviceId: booking.serviceId,
      status: booking.status,
    });

    return NextResponse.json(
      {
        bookingId: booking.bookingId,
        status: booking.status,
        service: { id: service.id, name: service.name },
        scheduledDate: booking.scheduledDate,
        timeSlot: booking.timeSlot,
        address: {
          line: booking.addressLine,
          city: booking.city,
          postalCode: booking.postalCode,
        },
        contact: {
          name: booking.contactName,
          phone: booking.contactPhone,
          email: booking.contactEmail ?? null,
        },
        createdAt: booking.createdAt,
      },
      { status: 201 },
    );
  } catch (err) {
    logger.error('booking.persist_failed', {
      reason: err instanceof Error ? err.message : 'unknown',
    });
    return NextResponse.json(
      { error: 'BOOKING_PERSIST_FAILED', message: 'Could not save the booking. Try again.' },
      { status: 500 },
    );
  }
}
