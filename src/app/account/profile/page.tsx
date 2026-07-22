'use client';

import { AccountGuard } from '@/components/account/AccountGuard';
import { ProfileForm } from '@/components/account/ProfileForm';

export default function ProfilePage() {
  return (
    <AccountGuard title="Edit profile">
      <ProfileForm />
    </AccountGuard>
  );
}
