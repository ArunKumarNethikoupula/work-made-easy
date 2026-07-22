'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LogIn, UserPlus, Store } from 'lucide-react';

/** Sign in / Create account actions shown in the nav when signed out. */
export function AuthButtons() {
  const pathname = usePathname();
  const returnTo = encodeURIComponent(pathname || '/');
  return (
    <div className="flex items-center gap-1">
      <Link
        href="/host/onboarding"
        className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-[var(--text)] transition hover:text-brand-blue lg:inline-flex"
      >
        <Store className="h-4 w-4" aria-hidden="true" />
        <span>Become a host</span>
      </Link>
      <Link
        href={`/sign-in?returnTo=${returnTo}`}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-[var(--text)] transition hover:text-brand-blue"
      >
        <LogIn className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Sign in</span>
      </Link>
      <Link
        href={`/sign-up?returnTo=${returnTo}`}
        className="inline-flex items-center gap-1.5 rounded-full bg-brand-gradient px-3 py-2 text-sm font-semibold text-white shadow-glow transition hover:opacity-90"
      >
        <UserPlus className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Sign up</span>
      </Link>
    </div>
  );
}

export default AuthButtons;
