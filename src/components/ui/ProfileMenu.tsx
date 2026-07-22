'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, ClipboardList, KeyRound, LogOut, ChevronDown, Store, LayoutDashboard } from 'lucide-react';
import { useAuth } from './AuthProvider';
import type { SafeUser } from '@/lib/types';

const CUSTOMER_ITEMS = [
  { href: '/account/profile', label: 'Edit profile', icon: User },
  { href: '/account/orders', label: 'My orders', icon: ClipboardList },
  { href: '/account/password', label: 'Change password', icon: KeyRound },
];

const HOST_ITEMS = [
  { href: '/account/profile', label: 'Edit profile', icon: User },
  { href: '/host/services', label: 'My services', icon: Store },
  { href: '/host/dashboard', label: 'Host dashboard', icon: LayoutDashboard },
  { href: '/account/password', label: 'Change password', icon: KeyRound },
];

/** Profile dropdown shown in the nav when signed in. */
export function ProfileMenu({ user }: { user: SafeUser }) {
  const { logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const initial = user.name?.charAt(0).toUpperCase() || 'U';
  const items = user.role === 'host' ? HOST_ITEMS : CUSTOMER_ITEMS;

  async function handleSignOut() {
    setOpen(false);
    await logout();
    router.push('/');
    router.refresh();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-1.5 rounded-full py-1 pl-1 pr-2 transition hover:bg-black/5 dark:hover:bg-white/10"
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-gradient text-sm font-semibold text-white">
          {initial}
        </span>
        <ChevronDown className="text-muted h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          role="menu"
          className="surface absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-[color:var(--border)] p-1 shadow-glow"
        >
          <div className="border-b border-[color:var(--border)] px-3 py-2">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-muted truncate text-xs">{user.email}</p>
          </div>
          {items.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition hover:bg-black/5 dark:hover:bg-white/10"
            >
              <Icon className="text-muted h-4 w-4" aria-hidden="true" />
              {label}
            </Link>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-brand-teal transition hover:bg-black/5 dark:hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export default ProfileMenu;
