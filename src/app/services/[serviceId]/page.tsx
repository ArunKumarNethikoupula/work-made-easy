import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SERVICES, getServiceById, getCategoryById } from '@/lib/mock/services';
import { formatPrice } from '@/lib/constants';
import { BookingPanel } from '@/components/booking/BookingPanel';

interface Params {
  params: { serviceId: string };
}

export function generateStaticParams() {
  return SERVICES.map((s) => ({ serviceId: s.id }));
}

export function generateMetadata({ params }: Params): Metadata {
  const service = getServiceById(params.serviceId);
  if (!service) return { title: 'Service not found — work-made-easy' };
  return {
    title: `${service.name} — work-made-easy`,
    description: service.description,
  };
}

export default function ServiceDetailPage({ params }: Params) {
  const service = getServiceById(params.serviceId);
  if (!service) notFound();

  const category = getCategoryById(service.categoryId);
  const hours = Math.floor(service.durationMinutes / 60);
  const mins = service.durationMinutes % 60;
  const duration = hours ? `${hours}h${mins ? ` ${mins}m` : ''}` : `${mins}m`;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/services" className="text-muted mb-6 inline-block text-sm hover:text-genie-violet">
        ← Back to services
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          <div>
            <span className="rounded-full bg-genie-violet/10 px-3 py-1 text-xs font-medium text-genie-violet">
              {category?.name}
            </span>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{service.name}</h1>
            <p className="text-muted mt-2">{service.description}</p>
          </div>

          <div className="surface flex flex-wrap items-center gap-6 rounded-2xl p-5">
            <div>
              <p className="text-muted text-xs">From</p>
              <p className="text-xl font-bold">{formatPrice(service.price, service.priceUnit)}</p>
            </div>
            <div>
              <p className="text-muted text-xs">Duration</p>
              <p className="text-xl font-bold">~{duration}</p>
            </div>
            {service.rating != null && (
              <div>
                <p className="text-muted text-xs">Rating</p>
                <p className="text-xl font-bold text-genie-gold">★ {service.rating.toFixed(1)}</p>
              </div>
            )}
          </div>

          <div>
            <h2 className="mb-2 text-lg font-bold">What&apos;s included</h2>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {service.includes.map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm">
                  <span className="text-genie-violet" aria-hidden="true">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <BookingPanel service={service} />
      </div>
    </section>
  );
}
