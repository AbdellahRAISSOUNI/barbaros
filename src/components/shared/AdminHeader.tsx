'use client';

import { DashHeader } from './DashHeader';

export function AdminHeader({ className = '' }: { className?: string }) {
  return <DashHeader role="admin" className={className} />;
}

export default AdminHeader;
