'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { Bell, Search, ChevronDown, LogOut, UserRound } from 'lucide-react';

type Role = 'admin' | 'barber' | 'client';

const crumbs: Record<string, string> = {
  admin: 'Overview', reservations: 'Bookings', scanner: 'Check-in', clients: 'Clients', barbers: 'Barbers',
  leaderboard: 'Leaderboard', rewards: 'Rewards', 'barber-rewards': 'Barber milestones', services: 'Services',
  history: 'History', reports: 'Reports', settings: 'Settings', barber: 'Today', achievements: 'Milestones',
  client: 'Overview', qrcode: 'Member card', new: 'Book a visit', profile: 'Profile',
};

export function DashHeader({ role, className = '' }: { role: Role; className?: string }) {
  const { data: session } = useSession();
  const pathname = usePathname() || '';
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const [today, setToday] = useState('');

  useEffect(() => {
    setToday(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }));
    const onDown = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const parts = pathname.split('/').filter(Boolean);
  const label = crumbs[parts[parts.length - 1]] || 'Overview';
  const section = { admin: 'Owner', barber: 'Studio', client: 'Members' }[role];
  const name = session?.user?.name || section;
  const initials = name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  return (
    <header className={`sticky top-0 z-20 h-[72px] items-center justify-between border-b border-[#E9E2D6] bg-[#F7F4EE]/85 px-8 backdrop-blur-xl ${className || 'flex'}`}>
      <div className="flex items-center gap-3 text-[13px]">
        <span className="text-[#857B6E]">{section}</span>
        <span className="h-3 w-px bg-[#D8CEBF]" />
        <span className="font-medium text-[#1C1512]">{label}</span>
        {today && <span className="ml-3 hidden text-[#ADA394] xl:inline">{today}</span>}
      </div>

      <div className="flex items-center gap-2">
        <button className="hidden h-10 w-[260px] items-center gap-2.5 rounded-full border border-[#E9E2D6] bg-white px-4 text-[13px] text-[#ADA394] transition hover:border-[#D8CEBF] md:flex">
          <Search className="h-4 w-4" strokeWidth={1.6} />
          <span className="truncate whitespace-nowrap">Search</span>
          <kbd className="ml-auto rounded-md border border-[#E9E2D6] px-1.5 py-0.5 font-sans text-[10px] text-[#857B6E]">⌘K</kbd>
        </button>
        <button className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#E9E2D6] bg-white text-[#4E4740] transition hover:text-[#1C1512]" aria-label="Notifications">
          <Bell className="h-[17px] w-[17px]" strokeWidth={1.6} />
          <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#7A1F1F] ring-2 ring-white" />
        </button>

        <div className="relative" ref={ref}>
          <button onClick={() => setOpen((v) => !v)} className="flex h-10 items-center gap-2 rounded-full border border-[#E9E2D6] bg-white pl-1 pr-3 transition hover:border-[#D8CEBF]">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1C1512] text-[11px] font-semibold tracking-wide text-[#E6D5B3]">{initials}</span>
            <span className="hidden text-[13px] text-[#1C1512] md:inline">{name.split(' ')[0]}</span>
            <ChevronDown className="h-3.5 w-3.5 text-[#857B6E]" strokeWidth={1.8} />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-[#E9E2D6] bg-white py-1.5 shadow-[0_20px_40px_-20px_rgba(28,21,18,.35)]">
              <div className="border-b border-[#F3EFE8] px-4 py-3">
                <p className="text-[13px] font-medium text-[#1C1512]">{name}</p>
                <p className="truncate text-[12px] text-[#857B6E]">{session?.user?.email || section}</p>
              </div>
              <Link href={`/${role}/profile`} onClick={() => setOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-[13px] text-[#4E4740] hover:bg-[#FAF8F4]">
                <UserRound className="h-4 w-4" strokeWidth={1.6} /> Profile
              </Link>
              <button onClick={() => signOut({ redirect: true, callbackUrl: '/login' })} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[13px] text-[#4E4740] hover:bg-[#FAF8F4]">
                <LogOut className="h-4 w-4" strokeWidth={1.6} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
