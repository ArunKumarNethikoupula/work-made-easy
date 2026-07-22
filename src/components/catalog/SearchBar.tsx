'use client';

interface Props {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: Props) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <span
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
        aria-hidden="true"
      >
        🔍
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search services…"
        aria-label="Search services"
        className="surface w-full rounded-full py-2.5 pl-11 pr-4 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-genie-violet"
      />
    </div>
  );
}
