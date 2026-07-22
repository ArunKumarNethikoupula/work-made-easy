import type { Booking, BookingInput, BookingStatus } from '@/lib/types';

export interface NewBooking extends BookingInput {
  userId: number;
  serviceName: string;
  status: BookingStatus;
}

/**
 * Persistence boundary for bookings. Implementations are swappable
 * (Microsoft Access primary; JSON fallback for dev/test) per the persistence
 * clarification in spec.md.
 */
export interface BookingRepository {
  init(): Promise<void>;
  createBooking(booking: NewBooking): Promise<Booking>;
  listBookings(): Promise<Booking[]>;
  findById(bookingId: number): Promise<Booking | null>;
  updateStatus(bookingId: number, status: BookingStatus): Promise<void>;
}
