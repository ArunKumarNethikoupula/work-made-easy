import { describe, it, expect } from 'vitest';
import { validateBooking } from '@/lib/validation/booking';
import { TIME_SLOTS } from '@/lib/constants';

function futureDate(days = 3): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

const validInput = {
  serviceId: 'full-home-deep-cleaning',
  scheduledDate: futureDate(),
  timeSlot: TIME_SLOTS[4],
  addressLine: '12 Maple Street',
  city: 'Manchester',
  postalCode: 'M1 2AB',
  contactName: 'Alex Doe',
  contactPhone: '+44 7700 900123',
  contactEmail: 'alex@example.com',
};

describe('validateBooking', () => {
  it('accepts a fully valid booking', () => {
    const result = validateBooking(validInput);
    expect(result.valid).toBe(true);
    expect(result.serviceExists).toBe(true);
    expect(Object.keys(result.fields)).toHaveLength(0);
  });

  it('rejects a past date', () => {
    const result = validateBooking({ ...validInput, scheduledDate: '2000-01-01' });
    expect(result.valid).toBe(false);
    expect(result.fields.scheduledDate).toMatch(/past/i);
  });

  it('rejects an invalid time slot', () => {
    const result = validateBooking({ ...validInput, timeSlot: '99:00-100:00' });
    expect(result.valid).toBe(false);
    expect(result.fields.timeSlot).toBeTruthy();
  });

  it('rejects missing required fields', () => {
    const result = validateBooking({ serviceId: 'full-home-deep-cleaning' });
    expect(result.valid).toBe(false);
    expect(result.fields.contactName).toBeTruthy();
    expect(result.fields.addressLine).toBeTruthy();
    expect(result.fields.contactPhone).toBeTruthy();
  });

  it('rejects an invalid phone number', () => {
    const result = validateBooking({ ...validInput, contactPhone: 'abc' });
    expect(result.valid).toBe(false);
    expect(result.fields.contactPhone).toBeTruthy();
  });

  it('rejects an invalid email when provided', () => {
    const result = validateBooking({ ...validInput, contactEmail: 'not-an-email' });
    expect(result.valid).toBe(false);
    expect(result.fields.contactEmail).toBeTruthy();
  });

  it('flags a non-existent service', () => {
    const result = validateBooking({ ...validInput, serviceId: 'does-not-exist' });
    expect(result.serviceExists).toBe(false);
  });
});
