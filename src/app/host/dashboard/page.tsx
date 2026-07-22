'use client';

import { HostGuard } from '@/components/host/HostGuard';
import { EarningsDashboard } from '@/components/host/EarningsDashboard';

export default function HostDashboardPage() {
  return (
    <HostGuard title="Host dashboard">
      <EarningsDashboard />
    </HostGuard>
  );
}
