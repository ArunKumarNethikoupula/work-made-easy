'use client';

import { CreditCard, Banknote } from 'lucide-react';
import type { PaymentMethod } from '@/lib/types';
import { SLOT_BLOCKING_FEE } from '@/lib/payment/constants';
import { formatPrice } from '@/lib/constants';

interface Props {
  value: PaymentMethod;
  onChange: (m: PaymentMethod) => void;
}

export function PaymentMethodPicker({ value, onChange }: Props) {
  const optionCls = (active: boolean) =>
    `flex flex-1 cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
      active
        ? 'border-brand-blue bg-brand-blue/5 shadow-glow'
        : 'border-[color:var(--border)] hover:border-brand-blue/50'
    }`;

  return (
    <fieldset className="flex flex-col gap-3 sm:flex-row" aria-label="Payment method">
      <label className={optionCls(value === 'card')} data-testid="pay-card">
        <input
          type="radio"
          name="paymentMethod"
          className="sr-only"
          checked={value === 'card'}
          onChange={() => onChange('card')}
        />
        <CreditCard className="h-5 w-5 text-brand-blue" aria-hidden="true" />
        <span>
          <span className="block text-sm font-semibold">Card</span>
          <span className="text-muted block text-xs">Pay the full amount now</span>
        </span>
      </label>

      <label className={optionCls(value === 'cod')} data-testid="pay-cod">
        <input
          type="radio"
          name="paymentMethod"
          className="sr-only"
          checked={value === 'cod'}
          onChange={() => onChange('cod')}
        />
        <Banknote className="h-5 w-5 text-brand-teal" aria-hidden="true" />
        <span>
          <span className="block text-sm font-semibold">Cash on Delivery</span>
          <span className="text-muted block text-xs">
            Pay a {formatPrice(SLOT_BLOCKING_FEE)} slot-blocking fee now
          </span>
        </span>
      </label>
    </fieldset>
  );
}

export default PaymentMethodPicker;
