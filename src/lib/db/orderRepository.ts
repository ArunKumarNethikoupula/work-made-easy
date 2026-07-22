import type { Order, PaymentMethod, PaymentStatus } from '@/lib/types';

export interface NewOrder {
  userId: number;
  bookingId: number;
  hostId?: number;
  hostServiceId?: number;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  platformFee: number;
  hostPayout: number;
  paymentStatus: PaymentStatus;
  cardLast4?: string;
}

/**
 * Persistence boundary for orders/payments. Swappable (Access primary, JSON
 * fallback). Reads are always scoped to the owning user by the caller.
 */
export interface OrderRepository {
  init(): Promise<void>;
  createOrder(order: NewOrder): Promise<Order>;
  findByBookingId(bookingId: number): Promise<Order | null>;
  listByUser(userId: number): Promise<Order[]>;
  listByHost(hostId: number): Promise<Order[]>;
}
