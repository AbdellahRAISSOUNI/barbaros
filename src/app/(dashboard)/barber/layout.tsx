'use client';

import { AuthCheck } from '@/components/shared/AuthCheck';
import { AppShell } from '@/components/shared/AppShell';

export default function BarberLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthCheck barberOnly>
      <AppShell role="barber">{children}</AppShell>
    </AuthCheck>
  );
}
