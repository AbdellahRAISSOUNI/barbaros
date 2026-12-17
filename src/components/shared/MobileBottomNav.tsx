'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutGrid, CalendarPlus, QrCode, Gift, MoreHorizontal, CalendarDays, History, UserRound, LogOut, Award, ScanLine, X,
} from 'lucide-react';

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;
interface NavItem { href: string; icon: Icon; label: string; exactMatch?: boolean }

const config: Record<'barber' | 'client', { left: NavItem[]; center: NavItem; right: NavItem[]; more: NavItem[] }> = {
  client: {
    left: [
      { href: '/client', icon: LayoutGrid, label: 'Home', exactMatch: true },
      { href: '/client/reservations/new', icon: CalendarPlus, label: 'Book' },
    ],
    center: { href: '/client/qrcode', icon: QrCode, label: 'Card' },
    right: [{ href: '/client/rewards', icon: Gift, label: 'Rewards' }],
    more: [
      { href: '/client/reservations', icon: CalendarDays, label: 'Appointments' },
      { href: '/client/history', icon: History, label: 'Visit history' },
      { href: '/client/profile', icon: UserRound, label: 'Profile' },
    ],
  },
  barber: {
    left: [
      { href: '/barber', icon: LayoutGrid, label: 'Today', exactMatch: true },
      { href: '/barber/history', icon: History, label: 'Visits' },
    ],
    center: { href: '/barber/scanner', icon: ScanLine, label: 'Check in' },
    right: [{ href: '/barber/achievements', icon: Award, label: 'Milestones' }],
    more: [{ href: '/barber/profile', icon: UserRound, label: 'Profile' }],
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

  const Item = ({ item }: { item: NavItem }) => {
    const active = isActive(item.href, item.exactMatch);
    const I = item.icon;
    return (
      <Link href={item.href} className="relative flex flex-1 flex-col items-center justify-center gap-1 py-2">
        {active && <motion.span layoutId="mnav-dot" className="absolute top-1 h-1 w-1 rounded-full bg-[#D6BC8A]" />}
        <I className={`h-[20px] w-[20px] ${active ? 'text-[#F7F4EE]' : 'text-[#F7F4EE]/45'}`} strokeWidth={1.6} />
        <span className={`text-[10px] tracking-wide ${active ? 'text-[#F7F4EE]' : 'text-[#F7F4EE]/45'}`}>{item.label}</span>
      </Link>
    );
  };

  const C = c.center.icon;
  const centerActive = isActive(c.center.href);

  return (
    <>
      <div className="mobile-nav-container pointer-events-none px-4 pb-[max(env(safe-area-inset-bottom),12px)]">
        <nav className="pointer-events-auto mx-auto flex h-[64px] max-w-md items-stretch rounded-[22px] bg-[#17110E]/95 px-2 shadow-[0_18px_40px_-14px_rgba(28,21,18,.55)] ring-1 ring-white/[0.06] backdrop-blur-xl">
          {c.left.map((i) => <Item key={i.href} item={i} />)}
          <div className="flex flex-1 items-center justify-center">
            <Link
              href={c.center.href}
              aria-label={c.center.label}
              className={`-mt-7 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-[#B08D57] text-[#1C1512] shadow-[0_10px_24px_-8px_rgba(176,141,87,.8)] ring-[5px] ring-[#F7F4EE] transition active:scale-95 ${centerActive ? 'bg-[#D6BC8A]' : ''}`}
            >
              <C className="h-6 w-6" strokeWidth={1.7} />
            </Link>
          </div>
          {c.right.map((i) => <Item key={i.href} item={i} />)}
          <button onClick={() => setMore(true)} className="flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[#F7F4EE]/45">
            <MoreHorizontal className="h-[20px] w-[20px]" strokeWidth={1.6} />
            <span className="text-[10px] tracking-wide">More</span>
          </button>
        </nav>
      </div>

      <AnimatePresence>
        {more && (
          <>
            <motion.div className="fixed inset-0 z-[60] bg-[#1C1512]/40 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMore(false)} />
            <motion.div
              className="fixed inset-x-0 bottom-0 z-[61] rounded-t-[28px] bg-[#F7F4EE] px-5 pb-[max(env(safe-area-inset-bottom),20px)] pt-3"
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#D8CEBF]" />
              <div className="mb-3 flex items-center justify-between">
                <span className="font-display text-[22px] text-[#1C1512]">More</span>
                <button onClick={() => setMore(false)} className="flex h-9 w-9 items-center justify-center rounded-full bg-white ring-1 ring-[#E9E2D6]"><X className="h-4 w-4" strokeWidth={1.7} /></button>
              </div>
              <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-[#E9E2D6]">
                {c.more.map((i) => {
                  const I = i.icon;
                  return (
                    <Link key={i.href} href={i.href} onClick={() => setMore(false)} className="flex items-center gap-3 border-b border-[#F3EFE8] px-4 py-4 text-[15px] text-[#1C1512] last:border-0">
                      <I className="h-5 w-5 text-[#957446]" strokeWidth={1.6} /> {i.label}
                    </Link>
                  );
                })}
                <button onClick={() => signOut({ redirect: true, callbackUrl: '/login' })} className="flex w-full items-center gap-3 px-4 py-4 text-left text-[15px] text-[#7A1F1F]">
                  <LogOut className="h-5 w-5" strokeWidth={1.6} /> Sign out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default MobileBottomNav;
