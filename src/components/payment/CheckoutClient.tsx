'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Lock, Loader2 } from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';
import { PaymentMethodPicker } from './PaymentMethodPicker';
import { CardForm, type CardState } from './CardForm';
import { CodNotice } from './CodNotice';
import { PaymentSummary } from './PaymentSummary';
import { formatPrice } from '@/lib/constants';
import type { PaymentMethod } from '@/lib/types';

interface BookingSummary {
  bookingId: number;
  service: { id: string; name: string } | null;
  scheduledDate: string;
  timeSlot: string;
  totalAmount: number;
}

interface OrderResult {
  orderId: number;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  paymentStatus: string;
}

const EMPTY_CARD: CardState = { number: '', expiry: '', cvv: '', name: '' };

export function CheckoutClient() {
  const params = useSearchParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const bookingId = params.get('bookingId');

  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>('card');
  const [card, setCard] = useState<CardState>(EMPTY_CARD);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<OrderResult | null>(null);

  // Redirect to sign-in if unauthenticated.
  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/sign-in?returnTo=${encodeURIComponent(`/checkout?bookingId=${bookingId ?? ''}`)}`);
    }
  }, [loading, user, router, bookingId]);

  useEffect(() => {
    if (!bookingId) {
      setNotFound(true);
      return;
    }
    void (async () => {
      const res = await fetch(`/api/bookings/${bookingId}`, { cache: 'no-store' });
      if (res.ok) setBooking((await res.json()) as BookingSummary);
      else if (res.status !== 401) setNotFound(true);
    })();
  }, [bookingId]);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    if (!booking) return;
    setSubmitting(true);
    setErrors({});
    setServerError(null);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: booking.bookingId, paymentMethod: method, card }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201) {
        setOrder(data.order as OrderResult);
      } else if (res.status === 400 && data.fields) {
        setErrors(data.fields as Record<string, string>);
        setServerError('Please fix the highlighted fields.');
      } else if (res.status === 401) {
        router.replace('/sign-in');
      } else {
        setServerError(data.message ?? 'Payment could not be completed.');
      }
    } catch {
      setServerError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading || (!user && !notFound)) {
    return <p className="text-muted mx-auto max-w-2xl px-4 py-16 text-sm">Loading…</p>;
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-muted">We couldn&apos;t find that booking.</p>
        <Link href="/services" className="mt-4 inline-block rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow">
          Browse services
        </Link>
      </div>
    );
  }

  // Confirmation
  if (order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16" data-testid="booking-confirmation">
        <div className="surface rounded-2xl border border-[color:var(--border)] p-8 text-center shadow-glow">
          <CheckCircle2 className="mx-auto h-12 w-12 text-brand-green" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold">Booking confirmed!</h1>
          <p className="text-muted mt-1">{booking?.service?.name}</p>
          <dl className="mt-6 space-y-2 text-left text-sm">
            <div className="flex justify-between"><dt className="text-muted">Method</dt><dd className="font-medium">{order.paymentMethod.toUpperCase()}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Total</dt><dd className="font-medium">{formatPrice(order.totalAmount)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Paid now</dt><dd className="font-semibold text-brand-blue">{formatPrice(order.amountPaid)}</dd></div>
            {order.balanceDue > 0 && (
              <div className="flex justify-between"><dt className="text-muted">Due on delivery</dt><dd className="font-medium">{formatPrice(order.balanceDue)}</dd></div>
            )}
          </dl>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/account/orders" className="rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow">My orders</Link>
            <Link href="/services" className="rounded-full border border-[color:var(--border)] px-5 py-2.5 text-sm font-semibold">Book another</Link>
          </div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return <p className="text-muted mx-auto max-w-2xl px-4 py-16 text-sm">Loading booking…</p>;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold">Checkout</h1>
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <form onSubmit={handlePay} className="surface space-y-6 rounded-2xl border border-[color:var(--border)] p-6" noValidate>
          {serverError && (
            <p role="alert" className="rounded-lg border border-brand-teal/40 bg-brand-teal/10 px-3 py-2 text-sm text-brand-teal">
              {serverError}
            </p>
          )}

          <div>
            <h2 className="mb-3 text-sm font-semibold">Payment method</h2>
            <PaymentMethodPicker value={method} onChange={setMethod} />
          </div>

          {method === 'cod' && <CodNotice total={booking.totalAmount} />}

          <CardForm
            card={card}
            onChange={setCard}
            errors={errors}
            heading={method === 'cod' ? 'Card for the slot-blocking fee' : 'Card details'}
          />

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}
            {method === 'cod'
              ? `Pay fee & confirm`
              : `Pay ${formatPrice(booking.totalAmount)} & confirm`}
          </button>
        </form>

        <PaymentSummary
          serviceName={booking.service?.name ?? 'Service'}
          scheduledDate={booking.scheduledDate}
          timeSlot={booking.timeSlot}
          total={booking.totalAmount}
          method={method}
        />
      </div>
    </div>
  );
}

export default CheckoutClient;
