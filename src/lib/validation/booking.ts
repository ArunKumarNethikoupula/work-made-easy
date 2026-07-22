import type { BookingInput } from '@/lib/types';
import { isValidTimeSlot } from '@/lib/constants';
import { getServiceById } from '@/lib/mock/services';

export interface ValidationResult {
  valid: boolean;
  fields: Record<string, string>;
  serviceExists: boolean;
}

const PHONE_RE = /^[+]?[\d\s().-]{7,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTAL_RE = /^[A-Za-z0-9][A-Za-z0-9\s-]{1,11}$/;

function isNonEmpty(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

function isNotPastDate(dateStr: string): boolean {
  // Compare on calendar-day granularity in local time.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  return !Number.isNaN(target.getTime()) && target.getTime() >= today.getTime();
}

/**
 * Validates booking input at the system boundary (Constitution Principle III/V).
 * Returns per-field messages so the API/UI can highlight what to fix.
 */
export function validateBooking(input: Partial<BookingInput>): ValidationResult {
  const fields: Record<string, string> = {};

  if (!isNonEmpty(input.serviceId)) {
    fields.serviceId = 'A service must be selected.';
  }

  if (!isNonEmpty(input.scheduledDate)) {
    fields.scheduledDate = 'Please choose a date.';
  } else if (!isNotPastDate(input.scheduledDate)) {
    fields.scheduledDate = 'Date must not be in the past.';
  }

  if (!isNonEmpty(input.timeSlot)) {
    fields.timeSlot = 'Please choose a time slot.';
  } else if (!isValidTimeSlot(input.timeSlot)) {
    fields.timeSlot = 'Select a valid time slot.';
  }

  if (!isNonEmpty(input.addressLine)) fields.addressLine = 'Address is required.';
  if (!isNonEmpty(input.city)) fields.city = 'City is required.';

  if (!isNonEmpty(input.postalCode)) {
    fields.postalCode = 'Postcode is required.';
  } else if (!POSTAL_RE.test(input.postalCode.trim())) {
    fields.postalCode = 'Enter a valid postcode.';
  }

  if (!isNonEmpty(input.contactName)) fields.contactName = 'Name is required.';

  if (!isNonEmpty(input.contactPhone)) {
    fields.contactPhone = 'Phone number is required.';
  } else if (!PHONE_RE.test(input.contactPhone.trim())) {
    fields.contactPhone = 'Enter a valid phone number.';
  }

  if (isNonEmpty(input.contactEmail) && !EMAIL_RE.test(input.contactEmail.trim())) {
    fields.contactEmail = 'Enter a valid email address.';
  }

  const serviceExists = isNonEmpty(input.serviceId)
    ? Boolean(getServiceById(input.serviceId))
    : false;

  return { valid: Object.keys(fields).length === 0, fields, serviceExists };
}
