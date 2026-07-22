import type { Metadata } from 'next';
import { HostOnboarding } from '@/components/host/HostOnboarding';

export const metadata: Metadata = {
  title: 'Become a host · work-made-easy',
};

export default function HostOnboardingPage() {
  return <HostOnboarding />;
}
