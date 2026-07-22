import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CheckoutClient } from '@/components/payment/CheckoutClient';

export const metadata: Metadata = {
  title: 'Checkout · work-made-easy',
};

export default function CheckoutPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutClient />
    </Suspense>
  );
}
