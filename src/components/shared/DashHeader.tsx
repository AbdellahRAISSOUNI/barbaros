'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { BrandMark } from './CollapsibleSidebar';

type Role = 'admin' | 'barber' | 'client';

const crumbs: Record<string, string> = {
  admin: 'Overview', reservations: 'Bookings', scanner: 'Check-in', clients: 'Clients', barbers: 'Barbers',
  leaderboard: 'Team', rewards: 'Rewards', 'barber-rewards': 'Barber milestones', services: 'Services',
  history: 'History', reports: 'Reports', settings: 'Settings', barber: 'Today', achievements: 'Milestones',
  client: 'Overview', qrcode: 'Member card', new: 'Book a visit', profile: 'Profile',
};

export function DashHeader({ role, className = '' }: { role: Role; className?: string }) {
  const { data: session } = useSession();
  const pathname = usePathname() || '';
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
  }, []);

  const parts = pathname.split('/').filter(Boolean);
  const label = crumbs[parts[parts.length - 1]] || 'Overview';
  const section = { admin: 'Owner', barber: 'Barber', client: 'Member' }[role];
  const name = session?.user?.name || section;
  const book = role === 'client' ? '/client/reservations/new' : role === 'admin' ? '/admin/reservations' : '/barber/scanner';
  const bookLabel = role === 'client' ? 'Book a visit' : role === 'admin' ? 'New booking' : 'Check in a client';

  return (
    <header className={`sticky top-0 z-20 h-[72px] items-center justify-between border-b border-[var(--rule)] bg-[var(--paper)] px-10 ${className || 'flex'}`}>
      <div className="flex items-baseline gap-4 text-[14px]">
        <span className="font-[600] text-[var(--ink)]">{label}</span>
        {today && <span className="text-[var(--mute)]">{today}</span>}
      </div>
      <div className="flex items-center gap-6 text-[14px]">
        <Link href={`/${role}/profile`} className="text-[var(--ink-2)] hover:text-[var(--ink)]">{name}</Link>
        <Link href={book} className="inline-flex h-9 items-center rounded-[3px] bg-[var(--ink)] px-4 font-medium text-[var(--paper)] hover:bg-[#2B2824]">
          {bookLabel}
        </Link>
      </div>
    </header>
  );
}

/** Phone-only bar for layouts that hide the sidebar on small screens. */
export function MobileTopBar() {
  return (
    <div className="sticky top-0 z-30 flex h-14 items-center border-b border-[var(--rule)] bg-[var(--paper)] px-4 lg:hidden">
      <BrandMark size={22} />
    </div>
  );
}
