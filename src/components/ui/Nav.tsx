'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { AuthButtons } from './AuthButtons';
import { ProfileMenu } from './ProfileMenu';
import { useAuth } from './AuthProvider';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
];

export function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { user, loading } = useAuth();

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2" aria-label="work-made-easy home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/work-made-easy.svg"
            alt="work-made-easy"
            className="hidden h-9 w-auto text-[var(--text)] sm:block"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/work-made-easy-mark.svg"
            alt="work-made-easy"
            className="h-9 w-9 sm:hidden"
          />
        </Link>

        <div className="flex items-center gap-2">
          <ul className="hidden items-center gap-1 md:flex">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`rounded-full px-4 py-2 text-sm font-medium transition hover:text-genie-violet ${
                    isActive(link.href)
                      ? 'bg-genie-gradient text-white shadow-glow'
                      : 'text-[var(--text)]'
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <ThemeToggle />

          {!loading &&
            (user ? <ProfileMenu user={user} /> : <AuthButtons />)}

          <button
            type="button"
            className="surface inline-flex h-9 w-9 items-center justify-center rounded-full md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <span aria-hidden="true">{open ? '✕' : '☰'}</span>
          </button>
        </div>
      </nav>

      {open && (
        <ul className="flex flex-col gap-1 border-t border-[var(--border)] px-4 py-2 md:hidden">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={() => setOpen(false)}
                className={`block rounded-lg px-4 py-2 text-sm font-medium ${
                  isActive(link.href)
                    ? 'bg-genie-gradient text-white'
                    : 'text-[var(--text)]'
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
