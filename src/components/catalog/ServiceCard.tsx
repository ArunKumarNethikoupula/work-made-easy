import Link from 'next/link';
import type { Service } from '@/lib/types';
import { formatPrice } from '@/lib/constants';
import { getCategoryById } from '@/lib/mock/services';

export function ServiceCard({ service }: { service: Service }) {
  const category = getCategoryById(service.categoryId);
  const hours = Math.floor(service.durationMinutes / 60);
  const mins = service.durationMinutes % 60;
  const duration = hours ? `${hours}h${mins ? ` ${mins}m` : ''}` : `${mins}m`;

  return (
    <Link
      href={`/services/${service.id}`}
      data-testid="service-card"
      className="surface group flex flex-col gap-3 rounded-2xl p-5 transition hover:-translate-y-1 hover:shadow-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-genie-violet"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full bg-genie-violet/10 px-3 py-1 text-xs font-medium text-genie-violet">
          {category?.name ?? 'Service'}
        </span>
        {service.rating != null && (
          <span className="text-xs font-semibold text-genie-gold">★ {service.rating.toFixed(1)}</span>
        )}
      </div>

      <h3 className="text-lg font-bold leading-tight group-hover:text-genie-violet">
        {service.name}
      </h3>
      <p className="text-muted line-clamp-2 text-sm">{service.description}</p>

      <div className="mt-auto flex items-center justify-between pt-2">
        <span className="font-bold">{formatPrice(service.price, service.priceUnit)}</span>
        <span className="text-muted text-xs">~{duration}</span>
      </div>
    </Link>
  );
}
