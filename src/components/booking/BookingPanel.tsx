'use client';

import { useEffect, useState } from 'react';
import type { Service } from '@/lib/types';
import { HostPicker, type Offering } from '@/components/catalog/HostPicker';
import { BookingForm } from '@/components/booking/BookingForm';

/**
 * Coordinates host selection with the booking form on the service detail page:
 * loads the service's host offerings, lets the customer pick one, and passes the
 * chosen offering (id + price) into the booking form.
 */
export function BookingPanel({ service }: { service: Service }) {
  const [offerings, setOfferings] = useState<Offering[] | null>(null);
  const [selected, setSelected] = useState<Offering | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch(`/api/services/${service.id}/offerings`, { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { offerings: Offering[] };
        setOfferings(data.offerings);
        setSelected(data.offerings[0] ?? null); // default to the cheapest
      } else {
        setOfferings([]);
      }
    })();
  }, [service.id]);

  return (
    <div className="flex flex-col gap-4">
      {offerings === null ? (
        <p className="text-muted text-sm">Loading providers…</p>
      ) : (
        <HostPicker offerings={offerings} selectedId={selected?.hostServiceId ?? null} onSelect={setSelected} />
      )}
      <BookingForm
        service={service}
        hostServiceId={selected?.hostServiceId ?? null}
        priceOverride={selected?.price}
        disabled={offerings !== null && offerings.length === 0}
      />
    </div>
  );
}

export default BookingPanel;
