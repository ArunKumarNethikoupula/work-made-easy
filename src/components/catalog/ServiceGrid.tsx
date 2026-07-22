import type { Service } from '@/lib/types';
import { ServiceCard } from './ServiceCard';

export function ServiceGrid({ services }: { services: Service[] }) {
  if (services.length === 0) {
    return (
      <div className="surface flex flex-col items-center gap-3 rounded-2xl px-6 py-16 text-center">
        <span className="text-5xl" aria-hidden="true">
          🔍
        </span>
        <p className="text-lg font-semibold">No services found</p>
        <p className="text-muted text-sm">
          Try a different search term or clear the filters to see all services.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {services.map((service) => (
        <ServiceCard key={service.id} service={service} />
      ))}
    </div>
  );
}
