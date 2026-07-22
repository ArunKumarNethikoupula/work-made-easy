'use client';

import { useState } from 'react';
import { KeyRound, Loader2 } from 'lucide-react';

export function ChangePasswordForm() {
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('saving');
    setFields({});
    setError(null);
    const res = await fetch('/api/profile/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    if (res.ok) {
      setStatus('saved');
      setCurrent('');
      setNew('');
    } else {
      const data = await res.json().catch(() => ({}));
      if (data.fields) setFields(data.fields);
      setError(data.message || (data.fields ? 'Please fix the highlighted fields.' : 'Could not change password.'));
      setStatus('idle');
    }
  }

  const inputCls =
    'surface w-full rounded-lg px-3 py-2.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {error && (
        <p role="alert" className="rounded-lg border border-brand-teal/40 bg-brand-teal/10 px-3 py-2 text-sm text-brand-teal">
          {error}
        </p>
      )}
      <div>
        <label htmlFor="cur-pw" className="mb-1 block text-sm font-medium">Current password</label>
        <input id="cur-pw" type="password" autoComplete="current-password" className={inputCls} value={currentPassword} onChange={(e) => setCurrent(e.target.value)} />
        {fields.currentPassword && <p className="mt-1 text-xs text-brand-teal">{fields.currentPassword}</p>}
      </div>
      <div>
        <label htmlFor="new-pw" className="mb-1 block text-sm font-medium">New password</label>
        <input id="new-pw" type="password" autoComplete="new-password" className={inputCls} value={newPassword} onChange={(e) => setNew(e.target.value)} />
        {fields.newPassword && <p className="mt-1 text-xs text-brand-teal">{fields.newPassword}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={status === 'saving'}
          className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-60"
        >
          {status === 'saving' ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          Update password
        </button>
        {status === 'saved' && <span className="text-sm text-brand-green">Password updated.</span>}
      </div>
    </form>
  );
}

export default ChangePasswordForm;
