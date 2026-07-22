'use client';

import { useEffect, useRef } from 'react';
import { Search, CalendarClock, CreditCard, Sparkles, ShieldCheck, PoundSterling } from 'lucide-react';

const STEPS = [
  { icon: Search, title: 'Browse', body: 'Explore 50+ trusted home services across 5 categories.' },
  { icon: CalendarClock, title: 'Pick a 2-hour slot', body: 'Choose a time that suits you — available 24/7.' },
  { icon: CreditCard, title: 'Pay securely', body: 'Card or Cash on Delivery with a small slot-blocking fee.' },
  { icon: Sparkles, title: 'Relax', body: 'A vetted professional takes care of the rest.' },
];

const FEATURES = [
  { icon: ShieldCheck, title: 'Trusted professionals', body: 'Every service is delivered by vetted specialists.' },
  { icon: PoundSterling, title: 'Transparent pricing', body: 'Clear GBP pricing and durations up front — no surprises.' },
  { icon: CalendarClock, title: 'Book any time, 24/7', body: 'Same-day or scheduled — on your terms.' },
];

/**
 * Scroll-driven "how it works" tour + feature highlights. Uses GSAP ScrollTrigger
 * via gsap.matchMedia (pinned/scrubbed on desktop, simplified reveals on mobile),
 * and renders the final state immediately under prefers-reduced-motion.
 */
export function FeatureTour() {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const steps = Array.from(root.querySelectorAll<HTMLElement>('[data-step]'));
    const features = Array.from(root.querySelectorAll<HTMLElement>('[data-feature]'));

    if (reduce) {
      [...steps, ...features].forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      return;
    }

    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();

        // Desktop: pin the steps section and reveal each step on scrub.
        mm.add('(min-width: 768px)', () => {
          gsap.from(steps, {
            opacity: 0,
            y: 60,
            stagger: 0.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '[data-steps]',
              start: 'top 75%',
              end: 'bottom 60%',
              scrub: 1,
            },
          });
          gsap.from(features, {
            opacity: 0,
            y: 40,
            stagger: 0.12,
            ease: 'power2.out',
            scrollTrigger: { trigger: '[data-features]', start: 'top 80%' },
          });
        });

        // Mobile: lightweight fade/slide reveals (no pin/scrub to avoid jank).
        mm.add('(max-width: 767px)', () => {
          [...steps, ...features].forEach((el) => {
            gsap.from(el, {
              opacity: 0,
              y: 24,
              duration: 0.5,
              ease: 'power2.out',
              scrollTrigger: { trigger: el, start: 'top 90%' },
            });
          });
        });
      }, root);
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <div ref={rootRef}>
      {/* How it works */}
      <section data-steps className="mx-auto max-w-6xl px-4 py-16" aria-label="How it works">
        <div className="mb-10 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">How it works</h2>
          <p className="text-muted mt-2">Four simple steps from browsing to booked.</p>
        </div>
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              data-step
              className="surface relative rounded-2xl border border-[color:var(--border)] p-6"
            >
              <span className="absolute right-4 top-4 text-sm font-bold text-brand-blue/40">
                {i + 1}
              </span>
              <step.icon className="h-7 w-7 text-brand-blue" aria-hidden="true" />
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="text-muted mt-1 text-sm leading-relaxed">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Feature highlights */}
      <section
        data-features
        data-testid="feature-tour"
        className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3"
        aria-label="Why choose work-made-easy"
      >
        {FEATURES.map((f) => (
          <article
            key={f.title}
            data-feature
            className="surface rounded-2xl border border-[color:var(--border)] p-6 transition hover:shadow-glow"
          >
            <f.icon className="h-7 w-7 text-brand-teal" aria-hidden="true" />
            <h3 className="mt-3 text-lg font-semibold">{f.title}</h3>
            <p className="text-muted mt-2 text-sm leading-relaxed">{f.body}</p>
          </article>
        ))}
      </section>
    </div>
  );
}

export default FeatureTour;
