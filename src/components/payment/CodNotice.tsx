'use client';

import { Info } from 'lucide-react';
import { SLOT_BLOCKING_FEE } from '@/lib/payment/constants';
import { formatPrice } from '@/lib/constants';

export function CodNotice({ total }: { total: number }) {
  const balance = Math.max(0, total - SLOT_BLOCKING_FEE);
  return (
    <div className="flex gap-3 rounded-xl border border-brand-teal/40 bg-brand-teal/5 p-4">
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal" aria-hidden="true" />
      <div className="text-sm">
        <p className="font-semibold">Cash on Delivery</p>
        <p className="text-muted mt-1">
          You&apos;ll pay a {formatPrice(SLOT_BLOCKING_FEE)} slot-blocking fee now (via the card
          below) to reserve your slot. The remaining {formatPrice(balance)} is due in cash when
          the professional completes the job.
        </p>
      </div>
    </div>
  );
}

export default CodNotice;
