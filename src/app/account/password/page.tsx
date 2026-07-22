'use client';

import { AccountGuard } from '@/components/account/AccountGuard';
import { ChangePasswordForm } from '@/components/account/ChangePasswordForm';

export default function PasswordPage() {
  return (
    <AccountGuard title="Change password">
      <ChangePasswordForm />
    </AccountGuard>
  );
}
