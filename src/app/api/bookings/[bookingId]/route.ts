import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/guard';
import { getBookingRepository, getHostServiceRepository } from '@/lib/db';
import { getServiceById } from '@/lib/mock/services';

// GET /api/bookings/[bookingId] — owner-scoped booking summary for checkout
export async function GET(
  _request: Request,
  { params }: { params: { bookingId: string } },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'UNAUTHENTICATED' }, { status: 401 });

  const id = Number(params.bookingId);
  if (!id || Number.isNaN(id)) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }

  const bookings = await getBookingRepository();
  const booking = await bookings.findById(id);
  if (!booking) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  if (booking.userId !== user.userId) {
    return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });
  }

  const service = getServiceById(booking.serviceId);

  // Prefer the chosen host offering's price for the checkout total.
  let totalAmount = service ? service.price : 0;
  if (booking.hostServiceId) {
    const hostServices = await getHostServiceRepository();
    const offering = await hostServices.findById(booking.hostServiceId);
    if (offering) totalAmount = offering.price;
  }

  return NextResponse.json(
    {
      bookingId: booking.bookingId,
      status: booking.status,
      service: service ? { id: service.id, name: service.name } : null,
      scheduledDate: booking.scheduledDate,
      timeSlot: booking.timeSlot,
      address: { line: booking.addressLine, city: booking.city, postalCode: booking.postalCode },
      totalAmount,
    },
    { status: 200 },
  );
}
