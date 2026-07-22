'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Service } from '@/lib/types';
import { TIME_SLOTS, formatPrice } from '@/lib/constants';

interface FormState {
  scheduledDate: string;
  timeSlot: string;
  addressLine: string;
  city: string;
  postalCode: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  notes: string;
}

const EMPTY: FormState = {
  scheduledDate: '',
  timeSlot: '',
  addressLine: '',
  city: '',
  postalCode: '',
  contactName: '',
  contactPhone: '',
  contactEmail: '',
  notes: '',
};

const PHONE_RE = /^[+]?[\d\s().-]{7,20}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function BookingForm({
  service,
  hostServiceId = null,
  priceOverride,
  disabled = false,
}: {
  service: Service;
  hostServiceId?: number | null;
  priceOverride?: number;
  disabled?: boolean;
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const set = (key: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function clientValidate(): Record<string, string> {
    const errs: Record<string, string> = {};
    if (!form.scheduledDate) errs.scheduledDate = 'Please choose a date.';
    else if (form.scheduledDate < todayStr()) errs.scheduledDate = 'Date must not be in the past.';
    if (!form.timeSlot) errs.timeSlot = 'Please choose a time slot.';
    if (!form.addressLine.trim()) errs.addressLine = 'Address is required.';
    if (!form.city.trim()) errs.city = 'City is required.';
    if (!form.postalCode.trim()) errs.postalCode = 'Postcode is required.';
    if (!form.contactName.trim()) errs.contactName = 'Name is required.';
    if (!form.contactPhone.trim()) errs.contactPhone = 'Phone number is required.';
    else if (!PHONE_RE.test(form.contactPhone.trim()))
      errs.contactPhone = 'Enter a valid phone number.';
    if (form.contactEmail.trim() && !EMAIL_RE.test(form.contactEmail.trim()))
      errs.contactEmail = 'Enter a valid email address.';
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const errs = clientValidate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          serviceId: service.id,
          hostServiceId: hostServiceId ?? undefined,
          ...form,
        }),
      });
      const data = await res.json();
      if (res.status === 201) {
        // Proceed to the payment step for this booking.
        router.push(`/checkout?bookingId=${data.bookingId}`);
      } else if (res.status === 401) {
        // Not signed in — send to sign-in and return here afterward.
        router.push(`/sign-in?returnTo=${encodeURIComponent(`/services/${service.id}`)}`);
      } else if (res.status === 400 && data.fields) {
        setErrors(data.fields as Record<string, string>);
      } else {
        setServerError(data.message ?? 'Something went wrong. Please try again.');
      }
    } catch {
      setServerError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  const field =
    'surface w-full rounded-lg px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-genie-violet';
  const errText = 'mt-1 text-xs text-genie-magenta';

  return (
    <form onSubmit={handleSubmit} noValidate className="surface flex flex-col gap-4 rounded-2xl p-6">
      <h2 className="text-xl font-bold">Book this service</h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="scheduledDate" className="mb-1 block text-sm font-medium">
            Date
          </label>
          <input
            id="scheduledDate"
            type="date"
            min={todayStr()}
            value={form.scheduledDate}
            onChange={set('scheduledDate')}
            className={field}
            aria-invalid={!!errors.scheduledDate}
          />
          {errors.scheduledDate && <p className={errText}>{errors.scheduledDate}</p>}
        </div>

        <div>
          <label htmlFor="timeSlot" className="mb-1 block text-sm font-medium">
            Time slot
          </label>
          <select
            id="timeSlot"
            value={form.timeSlot}
            onChange={set('timeSlot')}
            className={field}
            aria-invalid={!!errors.timeSlot}
          >
            <option value="">Select a slot (24/7)</option>
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
          {errors.timeSlot && <p className={errText}>{errors.timeSlot}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="addressLine" className="mb-1 block text-sm font-medium">
          Address
        </label>
        <input
          id="addressLine"
          value={form.addressLine}
          onChange={set('addressLine')}
          className={field}
          aria-invalid={!!errors.addressLine}
        />
        {errors.addressLine && <p className={errText}>{errors.addressLine}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="city" className="mb-1 block text-sm font-medium">
            City
          </label>
          <input
            id="city"
            value={form.city}
            onChange={set('city')}
            className={field}
            aria-invalid={!!errors.city}
          />
          {errors.city && <p className={errText}>{errors.city}</p>}
        </div>
        <div>
          <label htmlFor="postalCode" className="mb-1 block text-sm font-medium">
            Postcode
          </label>
          <input
            id="postalCode"
            value={form.postalCode}
            onChange={set('postalCode')}
            className={field}
            aria-invalid={!!errors.postalCode}
          />
          {errors.postalCode && <p className={errText}>{errors.postalCode}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contactName" className="mb-1 block text-sm font-medium">
            Name
          </label>
          <input
            id="contactName"
            value={form.contactName}
            onChange={set('contactName')}
            className={field}
            aria-invalid={!!errors.contactName}
          />
          {errors.contactName && <p className={errText}>{errors.contactName}</p>}
        </div>
        <div>
          <label htmlFor="contactPhone" className="mb-1 block text-sm font-medium">
            Phone
          </label>
          <input
            id="contactPhone"
            value={form.contactPhone}
            onChange={set('contactPhone')}
            className={field}
            aria-invalid={!!errors.contactPhone}
          />
          {errors.contactPhone && <p className={errText}>{errors.contactPhone}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="contactEmail" className="mb-1 block text-sm font-medium">
          Email <span className="text-muted">(optional)</span>
        </label>
        <input
          id="contactEmail"
          type="email"
          value={form.contactEmail}
          onChange={set('contactEmail')}
          className={field}
          aria-invalid={!!errors.contactEmail}
        />
        {errors.contactEmail && <p className={errText}>{errors.contactEmail}</p>}
      </div>

      <div>
        <label htmlFor="notes" className="mb-1 block text-sm font-medium">
          Notes <span className="text-muted">(optional)</span>
        </label>
        <textarea
          id="notes"
          rows={3}
          value={form.notes}
          onChange={set('notes')}
          className={field}
        />
      </div>

      {serverError && (
        <p className="rounded-lg bg-genie-magenta/10 px-3 py-2 text-sm text-genie-magenta" role="alert">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || disabled}
        className="rounded-full bg-genie-gradient px-6 py-3 font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-60"
      >
        {submitting
          ? 'Booking…'
          : priceOverride != null
            ? `Continue to payment · ${formatPrice(priceOverride)}`
            : 'Continue to payment'}
      </button>
    </form>
  );
}
