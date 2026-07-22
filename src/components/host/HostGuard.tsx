'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/ui/AuthProvider';

/**
 * Client-side guard for host pages: sends signed-out users to become-a-host,
 * and customers to their account (hosts only beyond this point).
 */
export function HostGuard({ title, children }: { title: string; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/host/onboarding');
    else if (user.role !== 'host') router.replace('/account/orders');
  }, [loading, user, router]);

  if (loading || !user || user.role !== 'host') {
    return <p className="text-muted mx-auto max-w-3xl px-4 py-16 text-sm">Loading…</p>;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold">{title}</h1>
      {children}
    </div>
  );
}

export default HostGuard;
