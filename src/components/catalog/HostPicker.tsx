'use client';

import { Store } from 'lucide-react';
import { formatPrice } from '@/lib/constants';

export interface Offering {
  hostServiceId: number;
  hostId: number;
  hostName: string;
  price: number;
}

interface Props {
  offerings: Offering[];
  selectedId: number | null;
  onSelect: (offering: Offering) => void;
}

export function HostPicker({ offerings, selectedId, onSelect }: Props) {
  if (offerings.length === 0) {
    return (
      <p className="text-muted surface rounded-xl border border-[color:var(--border)] p-4 text-sm">
        No hosts currently offer this service. Please check back soon.
      </p>
    );
  }

  return (
    <fieldset className="space-y-2" aria-label="Choose a provider">
      <legend className="mb-1 text-sm font-semibold">Choose a provider</legend>
      {offerings.map((o) => {
        const active = selectedId === o.hostServiceId;
        return (
          <label
            key={o.hostServiceId}
            className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-3 transition ${
              active ? 'border-brand-blue bg-brand-blue/5 shadow-glow' : 'border-[color:var(--border)] hover:border-brand-blue/50'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <input
                type="radio"
                name="host"
                className="sr-only"
                checked={active}
                onChange={() => onSelect(o)}
              />
              <Store className="h-4 w-4 text-brand-blue" aria-hidden="true" />
              <span className="text-sm font-medium">{o.hostName}</span>
            </span>
            <span className="text-sm font-semibold">{formatPrice(o.price)}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export default HostPicker;
