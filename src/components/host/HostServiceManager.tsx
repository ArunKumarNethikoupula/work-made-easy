'use client';

import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2, Loader2, PencilLine } from 'lucide-react';
import { SERVICES } from '@/lib/mock/services';
import { formatPrice } from '@/lib/constants';

interface Offering {
  hostServiceId: number;
  serviceId: string;
  serviceName: string;
  price: number;
  active: boolean;
}

export function HostServiceManager() {
  const [offerings, setOfferings] = useState<Offering[] | null>(null);
  const [serviceId, setServiceId] = useState('');
  const [price, setPrice] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch('/api/host-services', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as { offerings: Offering[] };
      setOfferings(data.offerings);
    } else {
      setOfferings([]);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const availableServices = useMemo(() => {
    const active = new Set((offerings ?? []).filter((o) => o.active).map((o) => o.serviceId));
    return SERVICES.filter((s) => !active.has(s.id));
  }, [offerings]);

  async function addOffering(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!serviceId || !price) {
      setError('Choose a service and enter a price.');
      return;
    }
    setBusy(true);
    const res = await fetch('/api/host-services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId, price: Number(price) }),
    });
    if (res.ok) {
      setServiceId('');
      setPrice('');
      await load();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.message || data.fields?.price || 'Could not add the service.');
    }
    setBusy(false);
  }

  async function reprice(o: Offering) {
    const next = window.prompt(`New price for ${o.serviceName} (£)`, String(o.price));
    if (next === null) return;
    const value = Number(next);
    if (!value || value <= 0) return;
    const res = await fetch(`/api/host-services/${o.hostServiceId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price: value }),
    });
    if (res.ok) await load();
  }

  async function remove(o: Offering) {
    const res = await fetch(`/api/host-services/${o.hostServiceId}`, { method: 'DELETE' });
    if (res.ok) await load();
  }

  const active = (offerings ?? []).filter((o) => o.active);

  return (
    <div className="space-y-8">
      <form onSubmit={addOffering} className="surface rounded-2xl border border-[color:var(--border)] p-5">
        <h2 className="mb-3 text-sm font-semibold">Add a service</h2>
        {error && <p className="mb-3 rounded-lg border border-brand-teal/40 bg-brand-teal/10 px-3 py-2 text-sm text-brand-teal">{error}</p>}
        <div className="flex flex-col gap-3 sm:flex-row">
          <select
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            aria-label="Service"
            className="surface flex-1 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            <option value="">Select a service…</option>
            {availableServices.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            step="1"
            placeholder="Price £"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-label="Price"
            className="surface w-full rounded-lg px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue sm:w-32"
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add
          </button>
        </div>
      </form>

      <div>
        <h2 className="mb-3 text-sm font-semibold">Your services ({active.length})</h2>
        {offerings === null ? (
          <p className="text-muted text-sm">Loading…</p>
        ) : active.length === 0 ? (
          <p className="text-muted surface rounded-xl border border-[color:var(--border)] p-4 text-sm">
            You&apos;re not offering any services yet. Add one above to appear in the catalog.
          </p>
        ) : (
          <ul className="space-y-2">
            {active.map((o) => (
              <li key={o.hostServiceId} className="surface flex items-center justify-between gap-3 rounded-xl border border-[color:var(--border)] p-3">
                <span className="text-sm font-medium">{o.serviceName}</span>
                <span className="flex items-center gap-3">
                  <span className="text-sm font-semibold">{formatPrice(o.price)}</span>
                  <button type="button" onClick={() => reprice(o)} aria-label={`Change price for ${o.serviceName}`} className="text-muted hover:text-brand-blue">
                    <PencilLine className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => remove(o)} aria-label={`Remove ${o.serviceName}`} className="text-muted hover:text-brand-teal">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default HostServiceManager;
