import Link from 'next/link';
import dynamic from 'next/dynamic';
import { FeatureTour } from '@/components/landing/FeatureTour';
import { CATEGORIES, SERVICES } from '@/lib/mock/services';

// 3D hero is client-only and lazy-loaded to keep the initial payload light.
const Hero3D = dynamic(() => import('@/components/landing/Hero3D'), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="h-full w-full rounded-full bg-brand-gradient opacity-70 blur-2xl"
    />
  ),
});

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div className="text-center md:text-left">
            <p className="text-brand-teal text-sm font-semibold uppercase tracking-wide">
              Home services, made easy
            </p>
            <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">
              Home services,{' '}
              <span className="bg-brand-gradient bg-clip-text text-transparent">
                done in a few taps
              </span>
            </h1>
            <p className="text-muted mx-auto mt-4 max-w-xl text-lg md:mx-0">
              Book from {SERVICES.length}+ trusted home services across{' '}
              {CATEGORIES.length} categories. Pick a 2-hour slot, pay securely, and
              relax — work-made-easy takes it from there.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:items-start">
              <Link
                href="/services"
                className="rounded-full bg-brand-gradient px-6 py-3 text-base font-semibold text-white shadow-glow transition hover:opacity-90"
              >
                Browse services
              </Link>
              <Link
                href="/about"
                className="rounded-full border border-[color:var(--border)] px-6 py-3 text-base font-semibold transition hover:bg-black/5 dark:hover:bg-white/10"
              >
                How it works
              </Link>
            </div>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-md animate-floaty">
            <Hero3D />
          </div>
        </div>
      </section>

      {/* Scroll-driven "how it works" tour + feature highlights */}
      <FeatureTour />

      {/* Closing CTA */}
      <section className="mx-auto w-full max-w-4xl px-4 pb-20 pt-8">
        <div className="surface flex flex-col items-center gap-4 rounded-2xl border border-[color:var(--border)] p-10 text-center shadow-glow">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to get started?</h2>
          <p className="text-muted max-w-xl">
            Explore the full catalog and book your first home service today.
          </p>
          <Link
            href="/services"
            className="rounded-full bg-brand-gradient px-6 py-3 text-base font-semibold text-white shadow-glow transition hover:opacity-90"
          >
            Explore all services
          </Link>
        </div>
      </section>
    </div>
  );
}
