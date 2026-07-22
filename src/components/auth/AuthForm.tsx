'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, User, LogIn, UserPlus, Loader2 } from 'lucide-react';
import { useAuth } from '@/components/ui/AuthProvider';

type Mode = 'sign-in' | 'sign-up';

interface AuthFormProps {
  mode: Mode;
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();
  const returnTo = params.get('returnTo') || '/services';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSignUp = mode === 'sign-up';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFields({});
    setError(null);
    setLoading(true);
    try {
      const endpoint = isSignUp ? '/api/auth/register' : '/api/auth/login';
      const payload = isSignUp ? { name, email, password } : { email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        if (data.fields) setFields(data.fields);
        setError(data.message || (data.fields ? 'Please fix the highlighted fields.' : 'Something went wrong.'));
        setLoading(false);
        return;
      }

      await refresh();
      router.push(returnTo);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  const inputCls =
    'surface w-full rounded-lg py-2.5 pl-10 pr-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue';
  const errCls = 'mt-1 text-xs text-brand-teal';

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="surface rounded-2xl border border-[color:var(--border)] p-8 shadow-glow">
        <h1 className="text-2xl font-bold">
          {isSignUp ? 'Create your account' : 'Welcome back'}
        </h1>
        <p className="text-muted mt-1 text-sm">
          {isSignUp
            ? 'Sign up to book home services in seconds.'
            : 'Sign in to book and manage your services.'}
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-brand-teal/40 bg-brand-teal/10 px-3 py-2 text-sm text-brand-teal"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {isSignUp && (
            <div>
              <label htmlFor="name" className="mb-1 block text-sm font-medium">
                Name
              </label>
              <div className="relative">
                <User className="text-muted pointer-events-none absolute left-3 top-2.5 h-4 w-4" aria-hidden="true" />
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={inputCls}
                  aria-invalid={Boolean(fields.name)}
                />
              </div>
              {fields.name && <p className={errCls}>{fields.name}</p>}
            </div>
          )}

          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">
              Email
            </label>
            <div className="relative">
              <Mail className="text-muted pointer-events-none absolute left-3 top-2.5 h-4 w-4" aria-hidden="true" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputCls}
                aria-invalid={Boolean(fields.email)}
              />
            </div>
            {fields.email && <p className={errCls}>{fields.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">
              Password
            </label>
            <div className="relative">
              <Lock className="text-muted pointer-events-none absolute left-3 top-2.5 h-4 w-4" aria-hidden="true" />
              <input
                id="password"
                type="password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputCls}
                aria-invalid={Boolean(fields.password)}
              />
            </div>
            {fields.password && <p className={errCls}>{fields.password}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-gradient px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : isSignUp ? (
              <UserPlus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            )}
            {isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="text-muted mt-6 text-center text-sm">
          {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Link
            href={isSignUp ? `/sign-in?returnTo=${encodeURIComponent(returnTo)}` : `/sign-up?returnTo=${encodeURIComponent(returnTo)}`}
            className="font-semibold text-brand-teal hover:underline"
          >
            {isSignUp ? 'Sign in' : 'Create one'}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default AuthForm;
