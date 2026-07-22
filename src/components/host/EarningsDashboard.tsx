'use client';

import { useEffect, useState } from 'react';
import { PoundSterling, BadgePercent, Wallet, Package } from 'lucide-react';
import { formatPrice } from '@/lib/constants';

interface OrderRow {
  orderId: number;
  service?: { id: string; name: string };
  scheduledDate?: string;
  totalAmount: number;
  platformFee: number;
  hostPayout: number;
  paymentMethod: string;
  paymentStatus: string;
}

interface Charge {
  chargeId: number;
  amount: number;
  periodStart: string;
  periodEnd: string;
  status: string;
}

interface Dashboard {
  summary: { activeOfferings: number; ordersReceived: number; grossSales: number; platformFees: number; netPayout: number };
  orders: OrderRow[];
  hostingCharges: Charge[];
}

export function EarningsDashboard() {
  const [data, setData] = useState<Dashboard | null>(null);

  useEffect(() => {
    void (async () => {
      const res = await fetch('/api/hosts/dashboard', { cache: 'no-store' });
      if (res.ok) setData((await res.json()) as Dashboard);
    })();
  }, []);

  if (!data) return <p className="text-muted text-sm">Loading your dashboard…</p>;

  const cards = [
    { icon: Package, label: 'Orders received', value: String(data.summary.ordersReceived) },
    { icon: PoundSterling, label: 'Gross sales', value: formatPrice(data.summary.grossSales) },
    { icon: BadgePercent, label: 'Platform fees (10%)', value: formatPrice(data.summary.platformFees) },
    { icon: Wallet, label: 'Net payout (90%)', value: formatPrice(data.summary.netPayout) },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="surface rounded-2xl border border-[color:var(--border)] p-4">
            <c.icon className="h-5 w-5 text-brand-blue" aria-hidden="true" />
            <p className="text-muted mt-2 text-xs">{c.label}</p>
            <p className="text-lg font-bold">{c.value}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold">Orders received</h2>
        {data.orders.length === 0 ? (
          <p className="text-muted surface rounded-xl border border-[color:var(--border)] p-4 text-sm">No orders yet.</p>
        ) : (
          <ul className="space-y-2">
            {data.orders.map((o) => (
              <li key={o.orderId} className="surface flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[color:var(--border)] p-3">
                <div>
                  <p className="text-sm font-medium">{o.service?.name ?? `Order #${o.orderId}`}</p>
                  <p className="text-muted text-xs">{o.scheduledDate} · {o.paymentMethod.toUpperCase()} · {o.paymentStatus}</p>
                </div>
                <div className="text-right text-sm">
                  <p className="font-semibold">{formatPrice(o.totalAmount)}</p>
                  <p className="text-muted text-xs">fee {formatPrice(o.platformFee)} · you {formatPrice(o.hostPayout)}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold">Hosting charges</h2>
        {data.hostingCharges.length === 0 ? (
          <p className="text-muted surface rounded-xl border border-[color:var(--border)] p-4 text-sm">No hosting charges recorded.</p>
        ) : (
          <ul className="space-y-2">
            {data.hostingCharges.map((c) => (
              <li key={c.chargeId} className="surface flex items-center justify-between rounded-xl border border-[color:var(--border)] p-3 text-sm">
                <span>Annual hosting fee · {c.periodStart} → {c.periodEnd}</span>
                <span className="font-semibold">{formatPrice(c.amount)} <span className="text-muted text-xs">({c.status})</span></span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default EarningsDashboard;
