'use client';

import { AccountGuard } from '@/components/account/AccountGuard';
import { OrdersList } from '@/components/account/OrdersList';

export default function OrdersPage() {
  return (
    <AccountGuard title="My orders">
      <OrdersList />
    </AccountGuard>
  );
}
