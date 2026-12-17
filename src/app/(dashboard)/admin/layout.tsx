'use client';

import { useState } from 'react';
import { AdminSidebar } from '@/components/shared/AdminSidebar';
import { AuthCheck } from '@/components/shared/AuthCheck';
import { AdminHeader } from '@/components/shared/AdminHeader';

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const [, setSidebarCollapsed] = useState(false);

  return (
    <AuthCheck adminOnly>
      <div className="dash flex min-h-screen">
        <div className="shrink-0 lg:bg-[#1F4A3E]">
          <AdminSidebar onCollapsedChange={setSidebarCollapsed} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader className="hidden lg:flex" />
          <main className="flex-1 px-4 pb-12 pt-20 lg:pt-10 sm:px-6 lg:px-10 lg:pt-8">
            <div className="mx-auto w-full max-w-[1320px]">{children}</div>
          </main>
        </div>
      </div>
    </AuthCheck>
  );
}
