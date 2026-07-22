'use client';

import { useMemo, useState } from 'react';
import type { Category, Service } from '@/lib/types';
import { SearchBar } from './SearchBar';
import { CategoryFilter } from './CategoryFilter';
import { ServiceGrid } from './ServiceGrid';

interface Props {
  services: Service[];
  categories: Category[];
}

export function CatalogBrowser({ services, categories }: Props) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      const matchesCategory = !category || s.categoryId === category;
      const matchesQuery =
        !q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [services, query, category]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <SearchBar value={query} onChange={setQuery} />
        <CategoryFilter categories={categories} active={category} onChange={setCategory} />
      </div>

      <p className="text-muted text-sm" aria-live="polite">
        Showing {filtered.length} of {services.length} services
      </p>

      <ServiceGrid services={filtered} />
    </div>
  );
}
