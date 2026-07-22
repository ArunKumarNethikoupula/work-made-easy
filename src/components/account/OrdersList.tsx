'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatPrice } from '@/lib/constants';

interface OrderRow {
  orderId: number;
  service?: { id: string; name: string };
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  paymentMethod: 'card' | 'cod';
  paymentStatus: string;
  createdAt: string;
}

export function OrdersList() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { orders: OrderRow[] };
        setOrders(data.orders);
      } else {
        setOrders([]);
      }
    })();
  }, []);

  if (orders === null) return <p className="text-muted text-sm">Loading your orders…</p>;

  if (orders.length === 0) {
    return (
      <div className="surface rounded-2xl border border-[color:var(--border)] p-8 text-center">
        <p className="text-muted">You have no orders yet.</p>
        <Link href="/services" className="mt-4 inline-block rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-90">
          Browse services
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-3">
      {orders.map((o) => (
        <li key={o.orderId} className="surface rounded-xl border border-[color:var(--border)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">{o.service?.name ?? `Order #${o.orderId}`}</p>
              <p className="text-muted text-xs">
                {new Date(o.createdAt).toLocaleDateString()} · {o.paymentMethod.toUpperCase()} · {o.paymentStatus}
              </p>
            </div>
            <div className="text-right text-sm">
              <p className="font-semibold">{formatPrice(o.totalAmount)}</p>
              {o.balanceDue > 0 && (
                <p className="text-muted text-xs">Paid {formatPrice(o.amountPaid)} · {formatPrice(o.balanceDue)} due</p>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default OrdersList;
