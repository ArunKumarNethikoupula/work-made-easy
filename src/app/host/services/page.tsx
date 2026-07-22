'use client';

import { HostGuard } from '@/components/host/HostGuard';
import { HostServiceManager } from '@/components/host/HostServiceManager';

export default function HostServicesPage() {
  return (
    <HostGuard title="Manage your services">
      <HostServiceManager />
    </HostGuard>
  );
}
