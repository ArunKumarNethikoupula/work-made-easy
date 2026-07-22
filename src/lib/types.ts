// Shared domain types — see specs/001-home-services-website/data-model.md

export interface Category {
  id: string;
  name: string;
}

export interface Service {
  id: string;
  name: string;
  categoryId: string;
  description: string;
  includes: string[];
  price: number; // indicative price in GBP (£)
  priceUnit: string; // e.g. "onwards", "per visit"
  durationMinutes: number;
  rating?: number; // 0–5
  imageRef?: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  order?: number;
}

export type BookingStatus =
  | 'requested'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export interface BookingInput {
  serviceId: string;
  hostServiceId?: number; // chosen host offering (Increment 4)
  scheduledDate: string; // ISO date (YYYY-MM-DD)
  timeSlot: string;
  addressLine: string;
  city: string;
  postalCode: string;
  contactName: string;
  contactPhone: string;
  contactEmail?: string;
  notes?: string;
}

export interface Booking extends BookingInput {
  bookingId: number;
  userId: number; // owning user
  serviceName: string;
  status: BookingStatus;
  createdAt: string; // ISO datetime
}

// --- Accounts ---

export type UserRole = 'customer' | 'host';

export interface User {
  userId: number;
  role: UserRole;
  name: string;
  email: string;
  passwordHash: string; // bcrypt hash — never sent to the client
  phone?: string;
  addressLine?: string;
  city?: string;
  postalCode?: string;
  createdAt: string;
}

// Safe projection returned by the API (no password hash).
export interface SafeUser {
  userId: number;
  role: UserRole;
  name: string;
  email: string;
  phone?: string;
  addressLine?: string;
  city?: string;
  postalCode?: string;
}

// --- Payments / Orders ---

export type PaymentMethod = 'card' | 'cod';

export type PaymentStatus = 'pending' | 'paid' | 'partially_paid';

export interface Order {
  orderId: number;
  userId: number;
  bookingId: number;
  hostId?: number; // fulfilling host (Increment 4)
  hostServiceId?: number; // booked offering
  paymentMethod: PaymentMethod;
  currency: 'GBP';
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  platformFee: number; // 10% of total (Increment 4)
  hostPayout: number; // total - platformFee
  paymentStatus: PaymentStatus;
  cardLast4?: string; // masked; full PAN/CVV never stored
  createdAt: string;
}

// --- Marketplace (Increment 4) ---

export interface HostService {
  hostServiceId: number;
  hostId: number;
  serviceId: string;
  price: number; // host-set price in GBP
  active: boolean;
  createdAt: string;
}

export interface HostingCharge {
  chargeId: number;
  hostId: number;
  amount: number; // £12
  currency: 'GBP';
  periodStart: string;
  periodEnd: string;
  status: 'charged';
  createdAt: string;
}
