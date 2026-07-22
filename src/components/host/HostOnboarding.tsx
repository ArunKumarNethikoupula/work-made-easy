'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Store, Mail, Lock, User, Loader2, BadgePercent, CalendarClock } from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';
import { formatPrice } from '@/lib/constants';
import { ANNUAL_HOSTING_FEE, PLATFORM_COMMISSION_PCT } from '@/lib/payment/constants';

export function HostOnboarding() {
  const router = useRouter();
  const { refresh } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFields({});
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role: 'host' }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 201) {
        await refresh();
        router.push('/host/services');
        router.refresh();
      } else {
        if (data.fields) setFields(data.fields);
        setError(data.message || 'Could not create the host account.');
        setLoading(false);
      }
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  const inputCls =
    'surface w-full rounded-lg py-2.5 pl-10 pr-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue';

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="surface rounded-2xl border border-[color:var(--border)] p-8 shadow-glow">
        <div className="flex items-center gap-2">
          <Store className="h-6 w-6 text-brand-blue" aria-hidden="true" />
          <h1 className="text-2xl font-bold">Become a host</h1>
        </div>
        <p className="text-muted mt-1 text-sm">
          List your services on work-made-easy and start receiving bookings.
        </p>

        <div className="mt-4 space-y-2 rounded-xl border border-[color:var(--border)] p-4 text-sm">
          <p className="flex items-center gap-2">
            <BadgePercent className="h-4 w-4 text-brand-teal" aria-hidden="true" />
            The platform takes a <strong>{PLATFORM_COMMISSION_PCT}% commission</strong> on each order.
          </p>
          <p className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-brand-teal" aria-hidden="true" />
            A <strong>{formatPrice(ANNUAL_HOSTING_FEE)} annual hosting fee</strong> applies, regardless of orders.
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-brand-teal/40 bg-brand-teal/10 px-3 py-2 text-sm text-brand-teal">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="h-name" className="mb-1 block text-sm font-medium">Business name</label>
            <div className="relative">
              <User className="text-muted pointer-events-none absolute left-3 top-2.5 h-4 w-4" aria-hidden="true" />
              <input id="h-name" className={inputCls} value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            {fields.name && <p className="mt-1 text-xs text-brand-teal">{fields.name}</p>}
          </div>
          <div>
            <label htmlFor="h-email" className="mb-1 block text-sm font-medium">Email</label>
            <div className="relative">
              <Mail className="text-muted pointer-events-none absolute left-3 top-2.5 h-4 w-4" aria-hidden="true" />
              <input id="h-email" type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            {fields.email && <p className="mt-1 text-xs text-brand-teal">{fields.email}</p>}
          </div>
          <div>
            <label htmlFor="h-password" className="mb-1 block text-sm font-medium">Password</label>
            <div className="relative">
              <Lock className="text-muted pointer-events-none absolute left-3 top-2.5 h-4 w-4" aria-hidden="true" />
              <input id="h-password" type="password" autoComplete="new-password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            {fields.password && <p className="mt-1 text-xs text-brand-teal">{fields.password}</p>}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Store className="h-4 w-4" />}
            Create host account & continue
          </button>
        </form>
      </div>
    </div>
  );
}

export default HostOnboarding;
