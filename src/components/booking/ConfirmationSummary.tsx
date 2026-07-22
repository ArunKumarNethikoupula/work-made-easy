import type { Service } from '@/lib/types';

export interface Confirmation {
  bookingId: number;
  status: string;
  service: { id: string; name: string };
  scheduledDate: string;
  timeSlot: string;
  address: { line: string; city: string; postalCode: string };
  contact: { name: string; phone: string; email: string | null };
  createdAt: string;
}

export function ConfirmationSummary({
  confirmation,
  service,
}: {
  confirmation: Confirmation;
  service: Service;
}) {
  return (
    <div className="surface rounded-2xl p-6" data-testid="booking-confirmation">
      <div className="mb-4 flex items-center gap-3">
        <span className="text-3xl" aria-hidden="true">
          🪔
        </span>
        <div>
          <h2 className="text-xl font-bold text-genie-violet">Booking confirmed!</h2>
          <p className="text-muted text-sm">
            Reference #{confirmation.bookingId} · status: {confirmation.status}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-muted">Service</dt>
          <dd className="font-semibold">{service.name}</dd>
        </div>
        <div>
          <dt className="text-muted">Date &amp; time</dt>
          <dd className="font-semibold">
            {confirmation.scheduledDate} · {confirmation.timeSlot}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Address</dt>
          <dd className="font-semibold">
            {confirmation.address.line}, {confirmation.address.city}{' '}
            {confirmation.address.postalCode}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Contact</dt>
          <dd className="font-semibold">
            {confirmation.contact.name} · {confirmation.contact.phone}
          </dd>
        </div>
      </dl>

      <p className="text-muted mt-4 text-xs">
        This is a demo confirmation with mocked data — no real professional will be dispatched.
      </p>
    </div>
  );
}
