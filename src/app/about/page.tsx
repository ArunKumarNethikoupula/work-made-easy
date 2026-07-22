import type { Metadata } from 'next';
import Link from 'next/link';
import { CATEGORIES, SERVICES } from '@/lib/mock/services';

export const metadata: Metadata = {
  title: 'About · work-made-easy',
  description:
    'Learn about work-made-easy — home services, made easy. Trusted home services booked in seconds.',
};

const VALUES = [
  {
    icon: '✅',
    title: 'Work made easy',
    body: 'Tell us what your home needs and we match you with the right professional for the job — fast.',
  },
  {
    icon: '🛡️',
    title: 'Trusted professionals',
    body: 'Every service is delivered by vetted specialists who take pride in their craft.',
  },
  {
    icon: '💷',
    title: 'Fair, upfront pricing',
    body: 'Clear starting prices in GBP and honest durations, so you always know what to expect.',
  },
  {
    icon: '🕑',
    title: 'On your schedule',
    body: 'Round-the-clock 2-hour slots let you book whenever life allows — day or night.',
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <header className="text-center">
        <p className="text-genie-magenta text-sm font-semibold uppercase tracking-wide">
          About us
        </p>
        <h1 className="mt-2 text-4xl font-extrabold">
          Home help, made{' '}
          <span className="bg-genie-gradient bg-clip-text text-transparent">easy</span>
        </h1>
        <p className="text-muted mx-auto mt-4 max-w-2xl text-lg">
          work-made-easy brings {SERVICES.length}+ home services across{' '}
          {CATEGORIES.length} categories into one effortless booking experience.
          Our mission is simple: make caring for your home as easy as it should be.
        </p>
      </header>

      <section className="mt-12 grid gap-6 sm:grid-cols-2">
        {VALUES.map((value) => (
          <article
            key={value.title}
            className="surface rounded-2xl border border-[color:var(--border)] p-6 shadow-sm"
          >
            <span className="text-3xl" aria-hidden="true">
              {value.icon}
            </span>
            <h2 className="mt-3 text-lg font-semibold">{value.title}</h2>
            <p className="text-muted mt-2 text-sm leading-relaxed">{value.body}</p>
          </article>
        ))}
      </section>

      <section className="surface mt-12 rounded-2xl border border-[color:var(--border)] p-8 text-center shadow-glow">
        <h2 className="text-2xl font-bold">What we offer</h2>
        <p className="text-muted mx-auto mt-3 max-w-2xl">
          From deep cleaning and appliance repairs to beauty, wellness and home
          improvement, our catalogue covers the everyday and the unexpected —
          all bookable in a few taps.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((category) => (
            <span
              key={category.id}
              className="rounded-full border border-[color:var(--border)] px-4 py-1.5 text-sm font-medium"
            >
              {category.name}
            </span>
          ))}
        </div>
        <Link
          href="/services"
          className="mt-8 inline-block rounded-full bg-genie-gradient px-6 py-3 text-base font-semibold text-white shadow-glow transition hover:opacity-90"
        >
          Explore all services
        </Link>
      </section>
    </div>
  );
}
