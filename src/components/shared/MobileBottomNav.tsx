'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Home, CalendarPlus, QrCode, Gift, MoreHorizontal, CalendarDays, History, UserRound, LogOut, ScanLine, Award } from 'lucide-react';

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;
interface NavItem { href: string; label: string; icon: Icon; exactMatch?: boolean }

const config: Record<'barber' | 'client', { items: NavItem[]; more: NavItem[] }> = {
  client: {
    items: [
      { href: '/client', label: 'Home', icon: Home, exactMatch: true },
      { href: '/client/reservations/new', label: 'Book', icon: CalendarPlus },
      { href: '/client/qrcode', label: 'Card', icon: QrCode },
      { href: '/client/rewards', label: 'Rewards', icon: Gift },
    ],
    more: [
      { href: '/client/reservations', label: 'Appointments', icon: CalendarDays },
      { href: '/client/history', label: 'Visit history', icon: History },
      { href: '/client/profile', label: 'Profile', icon: UserRound },
    ],
  },
  barber: {
    items: [
      { href: '/barber', label: 'Today', icon: Home, exactMatch: true },
      { href: '/barber/scanner', label: 'Check in', icon: ScanLine },
      { href: '/barber/history', label: 'Visits', icon: History },
      { href: '/barber/achievements', label: 'Milestones', icon: Award },
    ],
    more: [{ href: '/barber/profile', label: 'Profile', icon: UserRound }],
  },
};

export function MobileBottomNav({ userType }: { userType: 'barber' | 'client' }) {
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  const c = config[userType];
  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    if (href.endsWith('/reservations') && pathname?.endsWith('/new')) return false;
    return pathname === href || pathname?.startsWith(href + '/');
  };

  const Tab = ({ active, icon: I, label }: { active: boolean; icon: Icon; label: string }) => (
    <>
      <span className={`flex h-8 w-14 items-center justify-center rounded-full transition ${active ? 'bg-[var(--forest-tint)] text-[var(--forest)]' : 'text-[var(--mute)]'}`}>
        <I className="h-[19px] w-[19px]" strokeWidth={active ? 2 : 1.7} />
      </span>
      <span className={`text-[11px] ${active ? 'font-semibold text-[var(--forest)]' : 'text-[var(--mute)]'}`}>{label}</span>
    </>
  );

  return (
    <>
      {more && (
        <>
          <div className="fixed inset-0 z-[60] bg-[#1F2622]/30" onClick={() => setMore(false)} />
          <div className="fixed inset-x-3 bottom-[calc(76px+env(safe-area-inset-bottom))] z-[61] overflow-hidden rounded-[16px] border border-[var(--rule)] bg-white shadow-[0_20px_40px_-20px_rgba(31,38,34,.35)]">
            {c.more.map((i) => {
              const I = i.icon;
              return (
                <Link key={i.href} href={i.href} onClick={() => setMore(false)} className="flex h-12 items-center gap-3 border-b border-[var(--rule-2)] px-4 text-[15px] text-[var(--ink)]">
                  <I className="h-[18px] w-[18px] text-[var(--forest-2)]" strokeWidth={1.7} /> {i.label}
                </Link>
              );
            })}
            <button onClick={() => signOut({ redirect: true, callbackUrl: '/login' })} className="flex h-12 w-full items-center gap-3 px-4 text-left text-[15px] text-[#A85033]">
              <LogOut className="h-[18px] w-[18px]" strokeWidth={1.7} /> Sign out
            </button>
          </div>
        </>
      )}
      <nav className="flex h-[68px] items-center border-t border-[var(--rule)] bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        {c.items.map((item) => (
          <Link key={item.href} href={item.href} className="flex flex-1 flex-col items-center gap-0.5">
            <Tab active={isActive(item.href, item.exactMatch)} icon={item.icon} label={item.label} />
          </Link>
        ))}
        <button onClick={() => setMore((v) => !v)} className="flex flex-1 flex-col items-center gap-0.5">
          <Tab active={more} icon={MoreHorizontal} label="More" />
        </button>
      </nav>
    </>
  );
}

export default MobileBottomNav;
