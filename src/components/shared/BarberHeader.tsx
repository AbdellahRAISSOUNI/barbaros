'use client';

import { DashHeader } from './DashHeader';

export function BarberHeader({ className = '' }: { className?: string }) {
  return <DashHeader role="barber" className={className} />;
}

export default BarberHeader;
