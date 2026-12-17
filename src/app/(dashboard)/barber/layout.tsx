'use client';

import { useState } from 'react';
import { BarberSidebar } from '@/components/shared/BarberSidebar';
import { BarberHeader } from '@/components/shared/BarberHeader';
import { AuthCheck } from '@/components/shared/AuthCheck';
import { MobileBottomNav } from '@/components/shared/MobileBottomNav';
import { MobileTopBar } from '@/components/shared/DashHeader';

export default function BarberLayout({ children }: { children: React.ReactNode }) {
  const [, setSidebarCollapsed] = useState(false);

  return (
    <AuthCheck barberOnly>
      <div className="dash flex min-h-screen">
        <div className="hidden lg:block lg:bg-[#1F4A3E]">
          <BarberSidebar onCollapsedChange={setSidebarCollapsed} />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <MobileTopBar />
          <BarberHeader className="hidden lg:flex" />
          <main className="flex-1 overflow-x-hidden px-4 pb-24 pt-6 sm:px-6 lg:px-10 lg:pb-12 lg:pt-8">
            <div className="mx-auto w-full max-w-[1240px]">{children}</div>
          </main>
          <div className="fixed inset-x-0 bottom-0 z-50 lg:hidden">
            <MobileBottomNav userType="barber" />
          </div>
        </div>
      </div>
    </AuthCheck>
  );
}
