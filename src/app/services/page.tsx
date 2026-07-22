import type { Metadata } from 'next';
import { SERVICES, CATEGORIES } from '@/lib/mock/services';
import { CatalogBrowser } from '@/components/catalog/CatalogBrowser';

export const metadata: Metadata = {
  title: 'Services — work-made-easy',
  description: 'Browse 50 home services — cleaning, repairs, beauty and more.',
};

export default function ServicesPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold sm:text-4xl">Our Services</h1>
        <p className="text-muted mt-2 max-w-2xl">
          Fifty trusted home services, available 24/7. Pick one, choose a slot, and consider it
          done — your wish, our command.
        </p>
      </header>

      <CatalogBrowser services={SERVICES} categories={CATEGORIES} />
    </section>
  );
}
