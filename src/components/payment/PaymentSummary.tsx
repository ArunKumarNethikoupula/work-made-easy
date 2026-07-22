'use client';

import type { PaymentMethod } from '@/lib/types';
import { SLOT_BLOCKING_FEE } from '@/lib/payment/constants';
import { formatPrice } from '@/lib/constants';

interface Props {
  serviceName: string;
  scheduledDate: string;
  timeSlot: string;
  total: number;
  method: PaymentMethod;
}

export function PaymentSummary({ serviceName, scheduledDate, timeSlot, total, method }: Props) {
  const payNow = method === 'cod' ? Math.min(SLOT_BLOCKING_FEE, total) : total;
  const balance = method === 'cod' ? Math.max(0, total - payNow) : 0;

  return (
    <div className="surface rounded-2xl border border-[color:var(--border)] p-6">
      <h2 className="text-lg font-bold">Order summary</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Service</dt>
          <dd className="font-medium">{serviceName}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">When</dt>
          <dd className="font-medium">{scheduledDate} · {timeSlot}</dd>
        </div>
        <div className="flex justify-between border-t border-[color:var(--border)] pt-2">
          <dt className="text-muted">Total</dt>
          <dd className="font-semibold">{formatPrice(total)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Pay now</dt>
          <dd className="font-semibold text-brand-blue">{formatPrice(payNow)}</dd>
        </div>
        {balance > 0 && (
          <div className="flex justify-between">
            <dt className="text-muted">Due on delivery</dt>
            <dd className="font-medium">{formatPrice(balance)}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}

export default PaymentSummary;
