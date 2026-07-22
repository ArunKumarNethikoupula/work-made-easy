'use client';

import { useEffect, useState } from 'react';
import { Save, Loader2 } from 'lucide-react';

interface Profile {
  name: string;
  email: string;
  phone?: string;
  addressLine?: string;
  city?: string;
  postalCode?: string;
}

export function ProfileForm() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  useEffect(() => {
    void (async () => {
      const res = await fetch('/api/profile', { cache: 'no-store' });
      if (res.ok) setProfile((await res.json()) as Profile);
    })();
  }, []);

  if (!profile) {
    return <p className="text-muted text-sm">Loading your profile…</p>;
  }

  function set<K extends keyof Profile>(key: K, value: string) {
    setProfile((p) => (p ? { ...p, [key]: value } : p));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('saving');
    setFields({});
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: profile!.name,
        phone: profile!.phone,
        addressLine: profile!.addressLine,
        city: profile!.city,
        postalCode: profile!.postalCode,
      }),
    });
    if (res.ok) {
      setStatus('saved');
    } else {
      const data = await res.json().catch(() => ({}));
      if (data.fields) setFields(data.fields);
      setStatus('error');
    }
  }

  const inputCls =
    'surface w-full rounded-lg px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div>
        <label htmlFor="p-name" className="mb-1 block text-sm font-medium">Name</label>
        <input id="p-name" className={inputCls} value={profile.name} onChange={(e) => set('name', e.target.value)} />
        {fields.name && <p className="mt-1 text-xs text-brand-teal">{fields.name}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Email</label>
        <input className={`${inputCls} opacity-60`} value={profile.email} disabled />
      </div>
      <div>
        <label htmlFor="p-phone" className="mb-1 block text-sm font-medium">Phone</label>
        <input id="p-phone" className={inputCls} value={profile.phone ?? ''} onChange={(e) => set('phone', e.target.value)} />
        {fields.phone && <p className="mt-1 text-xs text-brand-teal">{fields.phone}</p>}
      </div>
      <div>
        <label htmlFor="p-addr" className="mb-1 block text-sm font-medium">Address</label>
        <input id="p-addr" className={inputCls} value={profile.addressLine ?? ''} onChange={(e) => set('addressLine', e.target.value)} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="p-city" className="mb-1 block text-sm font-medium">City</label>
          <input id="p-city" className={inputCls} value={profile.city ?? ''} onChange={(e) => set('city', e.target.value)} />
        </div>
        <div>
          <label htmlFor="p-pc" className="mb-1 block text-sm font-medium">Postcode</label>
          <input id="p-pc" className={inputCls} value={profile.postalCode ?? ''} onChange={(e) => set('postalCode', e.target.value)} />
          {fields.postalCode && <p className="mt-1 text-xs text-brand-teal">{fields.postalCode}</p>}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === 'saving'}
          className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-60"
        >
          {status === 'saving' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save changes
        </button>
        {status === 'saved' && <span className="text-sm text-brand-green">Saved.</span>}
        {status === 'error' && <span className="text-sm text-brand-teal">Please fix the errors above.</span>}
      </div>
    </form>
  );
}

export default ProfileForm;
