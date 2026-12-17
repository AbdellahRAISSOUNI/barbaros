'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';

interface NavItem { href: string; label: string; exactMatch?: boolean }

const config: Record<'barber' | 'client', { items: NavItem[]; more: NavItem[] }> = {
  client: {
    items: [
      { href: '/client', label: 'Home', exactMatch: true },
      { href: '/client/reservations/new', label: 'Book' },
      { href: '/client/qrcode', label: 'Card' },
      { href: '/client/rewards', label: 'Rewards' },
    ],
    more: [
      { href: '/client/reservations', label: 'Appointments' },
      { href: '/client/history', label: 'Visit history' },
      { href: '/client/profile', label: 'Profile' },
    ],
  },
  barber: {
    items: [
      { href: '/barber', label: 'Today', exactMatch: true },
      { href: '/barber/scanner', label: 'Check in' },
      { href: '/barber/history', label: 'Visits' },
      { href: '/barber/achievements', label: 'Milestones' },
    ],
    more: [{ href: '/barber/profile', label: 'Profile' }],
  },
};

/** Flat tab bar: words, not icons, with a red rule over the current tab. */
export function MobileBottomNav({ userType }: { userType: 'barber' | 'client' }) {
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  const c = config[userType];

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    if (href.endsWith('/reservations') && pathname?.endsWith('/new')) return false;
    return pathname === href || pathname?.startsWith(href + '/');
  };

  return (
    <>
      {more && (
        <div className="fixed inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] z-[61] border-t border-[var(--ink)] bg-[var(--paper)]">
          {c.more.map((i) => (
            <Link key={i.href} href={i.href} onClick={() => setMore(false)} className="flex h-12 items-center border-b border-[var(--rule)] px-5 text-[15px] text-[var(--ink)]">
              {i.label}
            </Link>
          ))}
          <button onClick={() => signOut({ redirect: true, callbackUrl: '/login' })} className="flex h-12 w-full items-center px-5 text-left text-[15px] text-[var(--red)]">
            Sign out
          </button>
        </div>
      )}
      <nav className="flex h-[56px] items-stretch border-t border-[var(--ink)] bg-[var(--paper)] pb-[env(safe-area-inset-bottom)]">
        {c.items.map((item) => {
          const active = isActive(item.href, item.exactMatch);
          return (
            <Link key={item.href} href={item.href} className={`relative flex flex-1 items-center justify-center text-[13px] ${active ? 'font-[650] text-[var(--ink)]' : 'text-[var(--mute)]'}`}>
              {active && <span className="absolute inset-x-4 top-[-1px] h-[3px] bg-[var(--red)]" />}
              {item.label}
            </Link>
          );
        })}
        <button onClick={() => setMore((v) => !v)} className={`flex flex-1 items-center justify-center text-[13px] ${more ? 'font-[650] text-[var(--ink)]' : 'text-[var(--mute)]'}`}>
          {more ? 'Close' : 'More'}
        </button>
      </nav>
    </>
  );
}

export default MobileBottomNav;
