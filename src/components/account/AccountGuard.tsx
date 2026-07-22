'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/components/ui/AuthProvider';

/**
 * Client-side guard for account pages: redirects to sign-in (with returnTo)
 * when there is no authenticated session.
 */
export function AccountGuard({ title, children }: { title: string; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/sign-in?returnTo=${encodeURIComponent(pathname || '/account/profile')}`);
    }
  }, [loading, user, router, pathname]);

  if (loading || !user) {
    return <p className="text-muted mx-auto max-w-2xl px-4 py-16 text-sm">Loading…</p>;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold">{title}</h1>
      {children}
    </div>
  );
}

export default AccountGuard;
