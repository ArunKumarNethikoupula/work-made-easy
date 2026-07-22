'use client';

import type { Category } from '@/lib/types';

interface Props {
  categories: Category[];
  active: string | null;
  onChange: (categoryId: string | null) => void;
}

export function CategoryFilter({ categories, active, onChange }: Props) {
  const base =
    'rounded-full px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-genie-violet';

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      <button
        type="button"
        onClick={() => onChange(null)}
        aria-pressed={active === null}
        className={`${base} ${active === null ? 'bg-genie-gradient text-white shadow-glow' : 'surface'}`}
      >
        All
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          onClick={() => onChange(c.id)}
          aria-pressed={active === c.id}
          className={`${base} ${active === c.id ? 'bg-genie-gradient text-white shadow-glow' : 'surface'}`}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
