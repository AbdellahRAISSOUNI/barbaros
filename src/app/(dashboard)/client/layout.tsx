'use client';

import { AuthCheck } from '@/components/shared/AuthCheck';
import { AppShell } from '@/components/shared/AppShell';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthCheck clientOnly>
      <AppShell role="client">{children}</AppShell>
    </AuthCheck>
  );
}
