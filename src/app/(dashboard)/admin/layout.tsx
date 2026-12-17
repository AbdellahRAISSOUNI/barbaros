'use client';

import { AuthCheck } from '@/components/shared/AuthCheck';
import { AppShell } from '@/components/shared/AppShell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthCheck adminOnly>
      <AppShell role="admin">{children}</AppShell>
    </AuthCheck>
  );
}
