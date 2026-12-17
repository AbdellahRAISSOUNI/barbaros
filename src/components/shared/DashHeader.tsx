'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Bell, Search, Plus } from 'lucide-react';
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
  useEffect(() => { setToday(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })); }, []);

  const parts = pathname.split('/').filter(Boolean);
  const label = crumbs[parts[parts.length - 1]] || 'Overview';
  const name = session?.user?.name || 'Account';
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  const book = role === 'client' ? '/client/reservations/new' : role === 'admin' ? '/admin/reservations' : '/barber/scanner';
  const bookLabel = role === 'client' ? 'Book a visit' : role === 'admin' ? 'New booking' : 'Check in';

  return (
    <header className={`sticky top-0 z-20 h-[68px] items-center justify-between gap-6 border-b border-[var(--rule)] bg-[var(--paper)]/90 px-8 backdrop-blur-md ${className || 'flex'}`}>
      <div className="flex items-baseline gap-3 text-[14px]">
        <span className="font-extrabold text-[var(--ink)]">{label}</span>
        {today && <span className="font-semibold text-[var(--mute)]">{today}</span>}
      </div>
      <div className="flex items-center gap-2.5">
        {role !== 'client' && <div className="hidden h-10 w-[240px] items-center gap-2 rounded-[10px] border border-[var(--rule)] bg-white px-3 text-[13.5px] text-[var(--faint)] xl:flex">
          <Search className="h-4 w-4" strokeWidth={1.8} /> Search clients, bookings
        </div>}
        <button className="relative flex h-10 w-10 items-center justify-center rounded-[12px] border-2 border-[var(--rule)] bg-white text-[var(--ink-2)]" aria-label="Notifications">
          <Bell className="h-[17px] w-[17px]" strokeWidth={1.7} />
          <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[var(--clay)] ring-2 ring-white" />
        </button>
        <Link href={book} className="chunky inline-flex h-10 items-center gap-1.5 rounded-[12px] bg-[var(--leaf)] px-4 text-[14.5px] font-extrabold text-white" style={{ ['--edge' as any]: 'var(--leaf-dark)' } as React.CSSProperties}>
          <Plus className="h-4 w-4" strokeWidth={3} /> {bookLabel}
        </Link>
        <Link href={`/${role}/profile`} className="ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-[#E9D49A] text-[12.5px] font-black text-[#1F4A3E]" title={name}>
          {initials}
        </Link>
      </div>
    </header>
  );
}

export function MobileTopBar() {
  return (
    <div className="sticky top-0 z-30 flex h-14 items-center border-b border-[var(--rule)] bg-[var(--paper)]/95 px-4 backdrop-blur lg:hidden">
      <BrandMark size={28} light={false} />
    </div>
  );
}
