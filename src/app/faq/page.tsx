import type { Metadata } from 'next';
import Link from 'next/link';
import { FaqAccordion } from '@/components/ui/FaqAccordion';
import { FAQ_ENTRIES } from '@/lib/mock/faq';

export const metadata: Metadata = {
  title: 'FAQ · work-made-easy',
  description:
    'Answers to common questions about booking, pricing, scheduling and coverage with work-made-easy.',
};

export default function FaqPage() {
  const entries = [...FAQ_ENTRIES].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <header className="text-center">
        <p className="text-genie-magenta text-sm font-semibold uppercase tracking-wide">
          Help centre
        </p>
        <h1 className="mt-2 text-4xl font-extrabold">Frequently asked questions</h1>
        <p className="text-muted mx-auto mt-4 max-w-xl text-lg">
          Everything you need to know about booking home services with
          work-made-easy.
        </p>
      </header>

      <section className="surface mt-10 rounded-2xl border border-[color:var(--border)] px-6 shadow-sm">
        <FaqAccordion entries={entries} />
      </section>

      <p className="text-muted mt-8 text-center text-sm">
        Still have questions?{' '}
        <Link href="/about" className="font-semibold text-genie-magenta hover:underline">
          Learn more about us
        </Link>{' '}
        or{' '}
        <Link href="/services" className="font-semibold text-genie-magenta hover:underline">
          browse our services
        </Link>
        .
      </p>
    </div>
  );
}
