'use client';

import { DashHeader } from './DashHeader';

export function ClientHeader({ className = '' }: { className?: string }) {
  return <DashHeader role="client" className={className} />;
}

export default ClientHeader;
